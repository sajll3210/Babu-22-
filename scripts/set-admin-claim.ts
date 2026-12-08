import 'dotenv/config';
import { FieldValue } from 'firebase-admin/firestore';
import { adminAuth, adminDb } from '../src/lib/firebase-admin.ts';

async function main() {
  const emailArg = process.argv[2] || process.env.ADMIN_EMAIL;
  if (!emailArg || emailArg.includes('YOUR_ADMIN_EMAIL')) {
    console.error(
      'Usage: npx tsx scripts/set-admin-claim.ts <admin-email@gmail.com>\n' +
        'Or set ADMIN_EMAIL in environment variables.'
    );
    process.exit(1);
  }

  const adminEmail = emailArg.trim().toLowerCase();
  const userRecord = await adminAuth.getUserByEmail(adminEmail);

  // Set Firebase Custom Claim { admin: true }
  await adminAuth.setCustomUserClaims(userRecord.uid, {
    ...(userRecord.customClaims || {}),
    admin: true,
  });

  // Also register UID in Firestore admins registry & users role
  await adminDb.collection('admins').doc(userRecord.uid).set(
    {
      uid: userRecord.uid,
      email: adminEmail,
      grantedAt: FieldValue.serverTimestamp(),
      grantedBy: 'scripts/set-admin-claim.ts',
    },
    { merge: true }
  );

  await adminDb.collection('users').doc(userRecord.uid).set(
    {
      uid: userRecord.uid,
      email: adminEmail,
      role: 'admin',
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  console.log(`✅ Granted Firebase Custom Claim { admin: true } to ${adminEmail} (uid: ${userRecord.uid})`);
  console.log('ℹ️ Note: The admin user must sign out and sign back in (or refresh their ID token) for the claim to take effect.');
}

main().catch((err) => {
  console.error('❌ Failed to set admin claim:', err?.message || err);
  process.exit(1);
});
