import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { requireEnv } from "./env";
import { E2E_PHONE, E2E_PREFIX } from "./test-data";

let clientPromise: Promise<SupabaseClient> | null = null;

/**
 * A broker session for test setup and cleanup only.
 *
 * It uses the same publishable key as the app, so Row Level Security still
 * applies: cleanup can remove properties, enquiries, notes and activities
 * because the broker policies allow it, and cannot touch anything they do not
 * already allow. No service-role key is used anywhere in the suite.
 */
export function getTestBrokerClient(): Promise<SupabaseClient> {
  clientPromise ??= signIn();
  return clientPromise;
}

async function signIn(): Promise<SupabaseClient> {
  const client = createClient(
    requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
    requireEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    },
  );

  const { error } = await client.auth.signInWithPassword({
    email: requireEnv("TEST_BROKER_EMAIL"),
    password: requireEnv("TEST_BROKER_PASSWORD"),
  });

  if (error) {
    throw new Error(`Test broker sign-in failed: ${error.message}`);
  }

  return client;
}

function expectNoError(
  result: { error: { message: string } | null },
  action: string,
): void {
  if (result.error) {
    throw new Error(`${action} failed: ${result.error.message}`);
  }
}

export async function deletePropertyIds(ids: string[]): Promise<void> {
  if (ids.length === 0) {
    return;
  }

  const client = await getTestBrokerClient();
  expectNoError(
    await client.from("properties").delete().in("id", ids),
    "Deleting test properties",
  );
}

/** Enquiries created by the suite share one phone number, so this is exact. */
export async function deleteTestLeads(): Promise<number> {
  const client = await getTestBrokerClient();
  const { data } = await client
    .from("leads")
    .select("id")
    .eq("phone", E2E_PHONE);
  const ids = ((data ?? []) as { id: string }[]).map((row) => row.id);

  if (ids.length === 0) {
    return 0;
  }

  expectNoError(
    await client.from("leads").delete().in("id", ids),
    "Deleting test enquiries",
  );

  return ids.length;
}

/** Removes anything a failed or interrupted run left behind. */
export async function sweepTestData(): Promise<{ properties: number; leads: number }> {
  const client = await getTestBrokerClient();
  const { data, error } = await client
    .from("properties")
    .delete()
    .like("title", `${E2E_PREFIX} %`)
    .select("id");

  if (error) {
    throw new Error(`Sweeping test properties failed: ${error.message}`);
  }

  const properties = ((data ?? []) as { id: string }[]).length;
  const leads = await deleteTestLeads();

  return { properties, leads };
}
