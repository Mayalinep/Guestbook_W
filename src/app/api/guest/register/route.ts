import { NextRequest, NextResponse } from "next/server";
import {
  formatFirstName,
  hashPin,
  isValidPin,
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

  if (normalizedFirstName.length < 2 || normalizedFirstName.length > 80) {
    return NextResponse.json(
      { error: "Le prénom doit contenir entre 2 et 80 caractères." },
      { status: 400 }
    );
  }
  if (!isValidPin(pin)) {
    return NextResponse.json(
      { error: "Le code PIN doit contenir entre 4 et 6 chiffres." },
      { status: 400 }
    );
  }

  const { data: existingRows, error: queryError } = await supabaseAdmin
    .from("guest_users")
    .select("id, first_name, pin_hash, created_at")
    .eq("first_name_normalized", normalizedFirstName)
    .order("created_at", { ascending: false })
    .limit(20);

  if (queryError) {
    return NextResponse.json({ error: "Impossible de créer ce compte." }, { status: 500 });
  }

  const existing = (existingRows ?? []).find((row: GuestRow) => verifyPin(pin, row.pin_hash));
  if (existing) {
    return NextResponse.json({
      user: { id: existing.id, name: existing.first_name },
      recovered: true,
    });
  }

  const { data, error } = await supabaseAdmin
    .from("guest_users")
    .insert({
      first_name: formattedFirstName,
      first_name_normalized: normalizedFirstName,
      pin_hash: hashPin(pin),
    })
    .select("id, first_name")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Impossible de créer ce compte." }, { status: 500 });
  }

  return NextResponse.json({
    user: { id: data.id, name: data.first_name },
    recovered: false,
  });
}
