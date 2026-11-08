import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { isAdminRole } from "@/lib/roles";

// Tujuan setelah login tanpa callbackUrl eksplisit: admin ke /admin, lainnya ke /riwayat.
// Dengan cacheComponents, akses sesi (cookies) harus berada di dalam Suspense.
async function Pengarah() {
  const session = await auth();

  if (!session?.user) {
    redirect("/masuk");
  }

  return redirect(isAdminRole(session.user.role) ? "/admin" : "/riwayat");
}

export default function ArahkanSetelahMasuk() {
  return (
    <Suspense fallback={null}>
      <Pengarah />
    </Suspense>
  );
}
