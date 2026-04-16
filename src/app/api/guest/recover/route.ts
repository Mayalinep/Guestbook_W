import { NextRequest, NextResponse } from "next/server";
import {
  formatFirstName,
  isRecoveryRateLimited,
  isValidPin,
  markRecoveryAttempt,
  normalizeFirstName,
  verifyPin,
} from "@/lib/server/guestAuth";
import { getSupabaseAdmin } from "@/lib/server/supabaseAdmin";

type GuestRow = {
  id: string;
  first_name: string;
  pin_hash: string;
  created_at: string;
};

export async function POST(req: NextRequest) {
  let supabaseAdmin;
  try {
    supabaseAdmin = getSupabaseAdmin();
  } catch {
    return NextResponse.json({ error: "Configuration serveur incomplète." }, { status: 503 });
  }

  const body = await req.json().catch(() => null);
  const firstName = typeof body?.firstName === "string" ? body.firstName : "";
  const pin = typeof body?.pin === "string" ? body.pin : "";

  const formattedFirstName = formatFirstName(firstName);
  const normalizedFirstName = normalizeFirstName(firstName);

  if (normalizedFirstName.length < 2 || normalizedFirstName.length > 80 || !isValidPin(pin)) {
    return NextResponse.json({ error: "Identifiants invalides." }, { status: 400 });
  }

  const rateKey = `${req.headers.get("x-forwarded-for") ?? "unknown"}:${normalizedFirstName}`;
  if (isRecoveryRateLimited(rateKey)) {
    return NextResponse.json(
      { error: "Trop de tentatives. Réessaie dans quelques minutes." },
      { status: 429 }
    );
  }

  const { data, error } = await supabaseAdmin
    .from("guest_users")
    .select("id, first_name, pin_hash, created_at")
    .eq("first_name_normalized", normalizedFirstName)
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) {
    return NextResponse.json({ error: "Impossible de vérifier ce compte." }, { status: 500 });
  }

  const user = (data ?? []).find((row: GuestRow) => verifyPin(pin, row.pin_hash));
  const success = Boolean(user);
  markRecoveryAttempt(rateKey, success);

  if (!user) {
    return NextResponse.json({ error: "Prénom ou PIN incorrect." }, { status: 401 });
  }

  return NextResponse.json({
    user: { id: user.id, name: user.first_name || formattedFirstName },
  });
}
