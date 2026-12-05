import type { SafeUser } from '../authentication/types';
import type { Medicine } from '../personal-wellness/domain';

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function shareDoctorSummaryPdf(params: {
  user: SafeUser;
  medicines: Medicine[];
  sosContact?: { name: string; phone: string } | null;
}) {
  const { user, medicines, sosContact } = params;
  const setup = (user.profileSetup ?? {}) as Record<string, unknown>;
  const bloodGroup = typeof setup.bloodGroup === 'string' && setup.bloodGroup ? setup.bloodGroup : '—';
  const city = typeof setup.location === 'string' && setup.location ? setup.location : '—';
  const dob = typeof setup.dateOfBirth === 'string' && setup.dateOfBirth ? setup.dateOfBirth : '—';
  const activeMeds = medicines.filter((m) => m.enabled);
  const generatedOn = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });

  const medRows = activeMeds.length
    ? activeMeds
        .map((m) => {
          const doses = m.doses.map((d) => `${esc(d.time)} (${esc(d.amount)})`).join(', ');
          const strength = m.strength ? ` ${esc(m.strength)}${esc(m.unit ?? '')}` : '';
          return `<tr><td><strong>${esc(m.name)}</strong>${strength}</td><td>${doses || '—'}</td><td>${esc(m.notes || '—')}</td></tr>`;
        })
        .join('')
    : '<tr><td colspan="3">No active medicines recorded.</td></tr>';

  const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  body { font-family: Arial, sans-serif; color: #163028; padding: 28px; line-height: 1.45; }
  h1 { color: #087D65; margin: 0 0 4px; font-size: 22px; }
  .sub { color: #546E64; font-size: 13px; margin-bottom: 18px; }
  .grid { display: table; width: 100%; border-collapse: collapse; margin-bottom: 18px; }
  .box { background: #F2F8F5; border: 1px solid #D3E6DD; border-radius: 8px; padding: 12px 14px; margin-bottom: 14px; }
  h2 { font-size: 15px; color: #087D65; margin: 16px 0 8px; border-bottom: 1px solid #D3E6DD; padding-bottom: 4px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th, td { border: 1px solid #D3E6DD; padding: 8px; text-align: left; vertical-align: top; }
  th { background: #E6F4F0; color: #087D65; }
  .foot { margin-top: 22px; font-size: 11px; color: #6B7E77; }
</style>
</head>
<body>
  <h1>Arogio Health Summary</h1>
  <div class="sub">Generated on ${esc(generatedOn)} (IST) · Patient-entered personal summary</div>
  <div class="box">
    <strong>Name:</strong> ${esc(user.fullName || user.username || 'Arogio User')}
    ${user.username ? `(@${esc(user.username)})` : ''}<br/>
    <strong>Date of Birth:</strong> ${esc(dob)} &nbsp;|&nbsp;
    <strong>Blood Group:</strong> ${esc(bloodGroup)} &nbsp;|&nbsp;
    <strong>City:</strong> ${esc(city)}<br/>
    <strong>Emergency Contact:</strong> ${sosContact ? `${esc(sosContact.name)} (${esc(sosContact.phone)})` : 'Not set'}
  </div>
  <h2>Active Medicines &amp; Schedule</h2>
  <table>
    <thead><tr><th>Medicine</th><th>Daily Doses</th><th>Notes</th></tr></thead>
    <tbody>${medRows}</tbody>
  </table>
  <div class="foot">This summary contains self-reported details from the Arogio app to assist during clinic visits. Always verify prescriptions with your doctor.</div>
</body>
</html>`;

  const Print = await import('expo-print');
  const Sharing = await import('expo-sharing');
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      dialogTitle: 'Share Doctor Health Summary PDF',
      UTI: 'com.adobe.pdf',
    });
  }
  return uri;
}
