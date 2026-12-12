import { sweepTestData } from "./broker";

/**
 * Best-effort sweep so an interrupted run cannot leave test rows on the target
 * project. It never fails the run; the report only needs to explain test
 * results, and a teardown error would hide them.
 */
export default async function globalTeardown(): Promise<void> {
  try {
    const removed = await sweepTestData();

    if (removed.properties > 0 || removed.leads > 0) {
      console.log(
        `e2e teardown removed ${removed.properties} leftover propert(ies) and ${removed.leads} leftover enquiri(es).`,
      );
    }
  } catch (error) {
    console.warn(
      `e2e teardown could not sweep test data: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}
