import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Platform, StyleSheet, Switch, TextInput, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AppScreen, useAppStyles } from '../../components/app/AppScreen';
import { AccessibleText as Text } from '../../components/ui/AccessibleText';
import { Button } from '../../components/ui/Button';
import { useTranslation } from '../../localization/LanguageProvider';
import { usePalette } from '../../theme/AppearanceProvider';
import { fonts } from '../../theme/tokens';
import { useAuth } from '../authentication/context/AuthContext';
import { familiesApi, type UsernameAvailability } from './familiesApi';

export function FamilyScreen() {
  const { t } = useTranslation();
  const a = useAppStyles();
  const colors = usePalette();
  const s = useStyles();
  const queryClient = useQueryClient();
  const { user, updateProfile, isSubmitting } = useAuth();

  const [usernameInput, setUsernameInput] = useState(user?.username ?? '');
  const [availability, setAvailability] = useState<UsernameAvailability | null>(null);
  const [usernameError, setUsernameError] = useState('');
  const [usernameSaved, setUsernameSaved] = useState(false);

  const [familyName, setFamilyName] = useState('');
  const [creatorRelation, setCreatorRelation] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [inviteUsername, setInviteUsername] = useState('');
  const [inviteRelation, setInviteRelation] = useState('');
  const [actionError, setActionError] = useState('');
  const [nudgeSentKey, setNudgeSentKey] = useState('');

  useEffect(() => {
    if (!user || Platform.OS === 'web') return;
    let active = true;
    void (async () => {
      try {
        const Notifications = await import('expo-notifications');
        const perm = await Notifications.getPermissionsAsync();
        if (!perm.granted || !active) return;
        const token = await Notifications.getExpoPushTokenAsync();
        if (active && token?.data) {
          await familiesApi.registerPushToken(token.data, Platform.OS === 'ios' ? 'ios' : 'android');
        }
      } catch {
        // Push token sync is best-effort.
      }
    })();
    return () => { active = false; };
  }, [user]);

  const mineQuery = useQuery({
    queryKey: ['families', 'mine', user?.id],
    queryFn: () => familiesApi.getMine(),
    enabled: Boolean(user),
  });

  const overviewQuery = useQuery({
    queryKey: ['families', 'overview', user?.id],
    queryFn: () => familiesApi.getOverview(),
    enabled: Boolean(user && mineQuery.data?.family),
  });

  const digestQuery = useQuery({
    queryKey: ['families', 'weekly-digest', user?.id],
    queryFn: () => familiesApi.getWeeklyDigest(),
    enabled: Boolean(user && mineQuery.data?.family),
  });

  const sosQuery = useQuery({
    queryKey: ['families', 'sos-recent', user?.id],
    queryFn: () => familiesApi.getRecentSos(),
    enabled: Boolean(user && mineQuery.data?.family),
  });

  const invalidateFamily = () => {
    void queryClient.invalidateQueries({ queryKey: ['families'] });
  };

  async function checkUsername() {
    setUsernameError('');
    setUsernameSaved(false);
    const cleaned = usernameInput.trim().toLowerCase().replace(/^@+/, '');
    if (!/^[a-z0-9_]{3,30}$/.test(cleaned)) {
      setAvailability({ username: cleaned, valid: false, available: false });
      setUsernameError(t('Use 3-30 lowercase letters, numbers, or underscores.'));
      return;
    }
    try {
      const res = await familiesApi.checkUsername(cleaned);
      setAvailability(res);
      if (!res.available) {
        setUsernameError(t('That username is already taken. Try another.'));
      }
    } catch {
      setUsernameError(t('Could not check username right now.'));
    }
  }

  async function saveUsername() {
    setUsernameError('');
    setUsernameSaved(false);
    const cleaned = usernameInput.trim().toLowerCase().replace(/^@+/, '');
    if (!/^[a-z0-9_]{3,30}$/.test(cleaned)) {
      setUsernameError(t('Use 3-30 lowercase letters, numbers, or underscores.'));
      return;
    }
    try {
      await updateProfile({ username: cleaned });
      setUsernameInput(cleaned);
      setUsernameSaved(true);
      setAvailability({ username: cleaned, valid: true, available: true });
      invalidateFamily();
    } catch (err) {
      setUsernameError(err instanceof Error ? err.message : t('Could not save username.'));
    }
  }

  const createMutation = useMutation({
    mutationFn: () => familiesApi.createFamily(familyName.trim(), creatorRelation.trim() || undefined),
    onSuccess: () => {
      setActionError('');
      setFamilyName('');
      setCreatorRelation('');
      invalidateFamily();
    },
    onError: (err) => setActionError(err instanceof Error ? err.message : t('Could not create family.')),
  });

  const joinMutation = useMutation({
    mutationFn: () => familiesApi.joinByCode(joinCode.trim()),
    onSuccess: () => {
      setActionError('');
      setJoinCode('');
      invalidateFamily();
    },
    onError: (err) => setActionError(err instanceof Error ? err.message : t('Invalid invite code.')),
  });

  const inviteMutation = useMutation({
    mutationFn: () => familiesApi.inviteByUsername(inviteUsername.trim(), inviteRelation.trim() || undefined),
    onSuccess: () => {
      setActionError('');
      setInviteUsername('');
      setInviteRelation('');
      invalidateFamily();
    },
    onError: (err) => setActionError(err instanceof Error ? err.message : t('Could not send invite.')),
  });

  const respondMutation = useMutation({
    mutationFn: ({ memberId, action }: { memberId: string; action: 'accept' | 'decline' }) =>
      familiesApi.respondInvite(memberId, action),
    onSuccess: () => {
      setActionError('');
      invalidateFamily();
    },
    onError: (err) => setActionError(err instanceof Error ? err.message : t('Could not update invite.')),
  });

  const sharingMutation = useMutation({
    mutationFn: (prefs: { shareMedicines?: boolean; shareActivity?: boolean }) =>
      familiesApi.updateSharing(prefs),
    onSuccess: () => invalidateFamily(),
  });

  const removeMutation = useMutation({
    mutationFn: (memberId: string) => familiesApi.removeMember(memberId),
    onSuccess: () => invalidateFamily(),
  });

  const nudgeMutation = useMutation({
    mutationFn: (input: { targetUserId: string; medicineName: string; time: string; key: string }) =>
      familiesApi.nudgeMember({ targetUserId: input.targetUserId, medicineName: input.medicineName, time: input.time }),
    onSuccess: (_res, vars) => setNudgeSentKey(vars.key),
    onError: (err) => setActionError(err instanceof Error ? err.message : t('Could not send reminder.')),
  });

  const mine = mineQuery.data;
  const overview = overviewQuery.data;
  const myMember = mine?.members.find((m) => m.userId === user?.id);
  const nowIstClock = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());

  return (
    <AppScreen
      back
      title={t('My Family')}
      onRefresh={() => {
        void mineQuery.refetch();
        void overviewQuery.refetch();
        void digestQuery.refetch();
        void sosQuery.refetch();
      }}
      refreshing={mineQuery.isRefetching}
    >
      <View style={s.section}>
        <Text accessibilityRole="header" style={a.sectionTitle}>
          {t('Your unique username')}
        </Text>
        <Text style={a.subtitle}>
          {user?.username
            ? `${t('Current username')}: @${user.username}`
            : t('Create a unique username so your family can add and care for you.')}
        </Text>
        <TextInput
          value={usernameInput}
          onChangeText={(value) => {
            setUsernameInput(value.toLowerCase());
            setAvailability(null);
            setUsernameError('');
            setUsernameSaved(false);
          }}
          placeholder={t('e.g. ramesh_sharma')}
          placeholderTextColor={colors.muted}
          autoCapitalize="none"
          autoCorrect={false}
          style={[s.input, { borderColor: colors.subtle, color: colors.ink, backgroundColor: colors.surface }]}
        />
        <View style={s.rowButtons}>
          <View style={{ flex: 1 }}>
            <Button title={t('Check')} variant="secondary" onPress={() => void checkUsername()} />
          </View>
          <View style={{ flex: 1 }}>
            <Button
              title={t('Save username')}
              loading={isSubmitting}
              onPress={() => void saveUsername()}
            />
          </View>
        </View>
        {availability?.valid && availability.available && !usernameSaved && (
          <Text style={[s.okText, { color: colors.primary }]}>@{availability.username} {t('is available!')}</Text>
        )}
        {usernameSaved && (
          <Text style={[s.okText, { color: colors.primary }]}>{t('Username saved.')}</Text>
        )}
        {!!usernameError && (
          <Text accessibilityRole="alert" style={[s.errText, { color: colors.error }]}>{usernameError}</Text>
        )}
      </View>

      {!!actionError && (
        <Text accessibilityRole="alert" style={[s.errText, { color: colors.error }]}>{actionError}</Text>
      )}

      {mineQuery.isPending && <ActivityIndicator accessibilityLabel={t('Loading family')} />}

      {!!mine?.pendingInvites?.length && (
        <View style={[s.card, { backgroundColor: colors.mintSurface }]}>
          <Text accessibilityRole="header" style={a.sectionTitle}>{t('Family invitations')}</Text>
          {mine.pendingInvites.map((inv) => (
            <View key={inv.memberId} style={s.inviteCard}>
              <Text style={s.bold}>{inv.familyName}</Text>
              <Text style={a.subtitle}>
                {t('Invited by')} {inv.invitedByName || `@${inv.invitedByUsername ?? ''}`}
                {inv.relationLabel ? ` · ${inv.relationLabel}` : ''}
              </Text>
              <View style={s.rowButtons}>
                <View style={{ flex: 1 }}>
                  <Button
                    title={t('Accept')}
                    loading={respondMutation.isPending}
                    onPress={() => respondMutation.mutate({ memberId: inv.memberId, action: 'accept' })}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Button
                    title={t('Decline')}
                    variant="secondary"
                    loading={respondMutation.isPending}
                    onPress={() => respondMutation.mutate({ memberId: inv.memberId, action: 'decline' })}
                  />
                </View>
              </View>
            </View>
          ))}
        </View>
      )}

      {!mineQuery.isPending && !mine?.family && (
        <>
          <View style={[s.card, { backgroundColor: colors.surface }]}>
            <Text accessibilityRole="header" style={a.sectionTitle}>{t('Create a family')}</Text>
            <Text style={a.subtitle}>{t('Start a family group to track medicines and daily activity together.')}</Text>
            <TextInput
              value={familyName}
              onChangeText={setFamilyName}
              placeholder={t('Family name (e.g. Sharma Family)')}
              placeholderTextColor={colors.muted}
              style={[s.input, { borderColor: colors.subtle, color: colors.ink, backgroundColor: colors.surface }]}
            />
            <TextInput
              value={creatorRelation}
              onChangeText={setCreatorRelation}
              placeholder={t('Your role (optional, e.g. Father / Son)')}
              placeholderTextColor={colors.muted}
              style={[s.input, { borderColor: colors.subtle, color: colors.ink, backgroundColor: colors.surface }]}
            />
            <Button
              title={t('Create family')}
              loading={createMutation.isPending}
              disabled={familyName.trim().length < 2}
              onPress={() => createMutation.mutate()}
            />
          </View>

          <View style={[s.card, { backgroundColor: colors.surface }]}>
            <Text accessibilityRole="header" style={a.sectionTitle}>{t('Join with invite code')}</Text>
            <TextInput
              value={joinCode}
              onChangeText={(value) => setJoinCode(value.toUpperCase())}
              placeholder={t('Enter 8-character family code')}
              placeholderTextColor={colors.muted}
              autoCapitalize="characters"
              style={[s.input, { borderColor: colors.subtle, color: colors.ink, backgroundColor: colors.surface }]}
            />
            <Button
              title={t('Join family')}
              variant="secondary"
              loading={joinMutation.isPending}
              disabled={joinCode.trim().length < 4}
              onPress={() => joinMutation.mutate()}
            />
          </View>
        </>
      )}

      {mine?.family && (
        <>
          {!!sosQuery.data?.events?.length && (
            <View style={[s.card, { backgroundColor: colors.errorSurface }]}>
              <Text accessibilityRole="header" style={[a.sectionTitle, { color: colors.error }]}>
                {t('Recent Family SOS Alerts')}
              </Text>
              {sosQuery.data.events.map((ev) => (
                <View key={ev.id} style={{ gap: 6, paddingTop: 4 }}>
                  <Text style={[s.bold, { color: colors.error }]}>
                    {ev.triggeredByName || `@${ev.triggeredByUsername ?? 'member'}`}
                    {ev.bloodGroup ? ` · ${t('Blood Group')}: ${ev.bloodGroup}` : ''}
                  </Text>
                  {!!ev.message && <Text style={a.subtitle}>{ev.message}</Text>}
                  {ev.latitude !== null && ev.longitude !== null && (
                    <Button
                      title={t('Open location on Maps')}
                      variant="danger"
                      onPress={() => void Linking.openURL(`https://maps.google.com/?q=${ev.latitude},${ev.longitude}`)}
                    />
                  )}
                </View>
              ))}
            </View>
          )}

          <View style={[s.card, { backgroundColor: colors.mintSurface }]}>
            <Text accessibilityRole="header" style={a.sectionTitle}>{mine.family.name}</Text>
            <Text selectable style={a.subtitle}>
              {t('Family invite code')}: {mine.family.inviteCode}
            </Text>
          </View>

          <View style={s.section}>
            <Text accessibilityRole="header" style={a.sectionTitle}>{t('Today’s family care')}</Text>
            {overviewQuery.isPending && <ActivityIndicator />}
            {overview?.members.map((m) => (
              <View key={m.memberId} style={[s.card, { backgroundColor: colors.surface }]}>
                <Text style={s.bold}>
                  {m.fullName || `@${m.username ?? 'member'}`}
                  {m.relationLabel ? ` (${m.relationLabel})` : ''}
                  {m.isSelf ? ` · ${t('You')}` : ''}
                </Text>
                {m.username && <Text style={a.subtitle}>@{m.username}</Text>}

                <View style={s.statBlock}>
                  <Text style={s.statTitle}>{t('Medicines today')}</Text>
                  {m.medicines.shared ? (
                    <>
                      <Text style={a.subtitle}>
                        {m.medicines.takenDoses} / {m.medicines.totalDoses} {t('taken')}
                      </Text>
                      {m.medicines.doses.map((d) => {
                        const overdue = d.status === 'pending' && d.time < nowIstClock;
                        const doseKey = `${m.userId}:${d.medicineId}:${d.time}`;
                        return (
                          <View key={`${d.medicineId}-${d.time}`} style={{ gap: 4, marginTop: 4 }}>
                            <Text
                              style={[
                                a.subtitle,
                                overdue && { color: colors.error, fontWeight: '700' },
                                d.status === 'taken' && { color: colors.primary },
                              ]}
                            >
                              • {d.time} — {d.name} ({d.amount}) · {overdue ? t('Overdue') : t(d.status)}
                            </Text>
                            {overdue && !m.isSelf && (
                              <Button
                                title={nudgeSentKey === doseKey ? t('Reminder sent') : t('Remind now')}
                                variant="secondary"
                                disabled={nudgeMutation.isPending || nudgeSentKey === doseKey}
                                onPress={() =>
                                  nudgeMutation.mutate({
                                    targetUserId: m.userId,
                                    medicineName: d.name,
                                    time: d.time,
                                    key: doseKey,
                                  })
                                }
                              />
                            )}
                          </View>
                        );
                      })}
                    </>
                  ) : (
                    <Text style={a.subtitle}>{t('Not shared')}</Text>
                  )}
                </View>

                <View style={s.statBlock}>
                  <Text style={s.statTitle}>{t('Activity & water')}</Text>
                  {m.activity.shared ? (
                    <Text style={a.subtitle}>
                      {t('Steps')}: {m.activity.steps ?? 0}
                      {m.activity.stepGoal ? ` / ${m.activity.stepGoal}` : ''} · {t('Water')}: {m.activity.waterMl} ml
                      {m.activity.waterGoalMl ? ` / ${m.activity.waterGoalMl} ml` : ''}
                    </Text>
                  ) : (
                    <Text style={a.subtitle}>{t('Not shared')}</Text>
                  )}
                </View>
              </View>
            ))}
          </View>

          {!!digestQuery.data?.members?.length && (
            <View style={s.section}>
              <Text accessibilityRole="header" style={a.sectionTitle}>{t('7-day family health digest')}</Text>
              {digestQuery.data.members.map((d) => (
                <View key={d.memberId} style={[s.card, { backgroundColor: colors.surface }]}>
                  <Text style={s.bold}>
                    {d.fullName || `@${d.username ?? 'member'}`}
                    {d.relationLabel ? ` (${d.relationLabel})` : ''}
                  </Text>
                  {d.medicines.shared && (
                    <Text style={a.subtitle}>
                      {t('Medicine adherence')}: {d.medicines.adherencePercent !== null ? `${d.medicines.adherencePercent}% (${d.medicines.takenDoses}/${d.medicines.scheduledDoses})` : t('No scheduled doses')}
                    </Text>
                  )}
                  {d.medicines.shared && d.medicines.lowStockMedicines.length > 0 && (
                    <Text style={[a.subtitle, { color: colors.error, fontWeight: '700' }]}>
                      {t('Refill needed')}: {d.medicines.lowStockMedicines.map((med) => `${med.name} (${med.stock} ${t('left')})`).join(', ')}
                    </Text>
                  )}
                  {d.activity.shared && (
                    <Text style={a.subtitle}>
                      {t('Avg daily steps')}: {d.activity.avgDailySteps ?? 0} · {t('Water goal met')}: {d.activity.waterGoalDays}/7 {t('days')}
                    </Text>
                  )}
                </View>
              ))}
            </View>
          )}

          {mine.family.myRole === 'admin' && (
            <View style={[s.card, { backgroundColor: colors.surface }]}>
              <Text accessibilityRole="header" style={a.sectionTitle}>{t('Add family member by username')}</Text>
              <TextInput
                value={inviteUsername}
                onChangeText={(value) => setInviteUsername(value.toLowerCase())}
                placeholder={t('Member @username')}
                placeholderTextColor={colors.muted}
                autoCapitalize="none"
                autoCorrect={false}
                style={[s.input, { borderColor: colors.subtle, color: colors.ink, backgroundColor: colors.surface }]}
              />
              <TextInput
                value={inviteRelation}
                onChangeText={setInviteRelation}
                placeholder={t('Relation (e.g. Mother, Grandfather, Child)')}
                placeholderTextColor={colors.muted}
                style={[s.input, { borderColor: colors.subtle, color: colors.ink, backgroundColor: colors.surface }]}
              />
              <Button
                title={t('Send family invite')}
                loading={inviteMutation.isPending}
                disabled={inviteUsername.trim().length < 3}
                onPress={() => inviteMutation.mutate()}
              />
            </View>
          )}

          <View style={[s.card, { backgroundColor: colors.surface }]}>
            <Text accessibilityRole="header" style={a.sectionTitle}>{t('Your sharing settings')}</Text>
            <View style={s.switchRow}>
              <Text style={[a.subtitle, { flex: 1 }]}>{t('Share my medicine schedule with family')}</Text>
              <Switch
                value={mine.family.myShareMedicines}
                onValueChange={(value) => sharingMutation.mutate({ shareMedicines: value })}
                trackColor={{ true: colors.primary }}
              />
            </View>
            <View style={s.switchRow}>
              <Text style={[a.subtitle, { flex: 1 }]}>{t('Share my steps & water with family')}</Text>
              <Switch
                value={mine.family.myShareActivity}
                onValueChange={(value) => sharingMutation.mutate({ shareActivity: value })}
                trackColor={{ true: colors.primary }}
              />
            </View>
            {myMember && (
              <Button
                title={t('Leave family')}
                variant="secondary"
                loading={removeMutation.isPending}
                onPress={() => removeMutation.mutate(myMember.memberId)}
              />
            )}
          </View>
        </>
      )}
    </AppScreen>
  );
}

function useStyles() {
  return StyleSheet.create({
    section: { gap: 10, marginBottom: 16 },
    card: { borderRadius: 16, padding: 16, gap: 10, marginBottom: 14 },
    inviteCard: { gap: 8, paddingTop: 8 },
    input: {
      borderWidth: 1,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 16,
      fontFamily: fonts.body,
    },
    rowButtons: { flexDirection: 'row', gap: 10 },
    bold: { fontFamily: fonts.heading, fontSize: 17, fontWeight: '700' },
    statBlock: { marginTop: 6, gap: 2 },
    statTitle: { fontFamily: fonts.heading, fontSize: 14, fontWeight: '600' },
    switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
    okText: { fontSize: 14, fontWeight: '600' },
    errText: { fontSize: 14, fontWeight: '600' },
  });
}
