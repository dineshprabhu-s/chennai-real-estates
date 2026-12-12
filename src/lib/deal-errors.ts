export function dealSaveErrorMessage(code: string | undefined): string {
  if (code === "23505") return "A deal has already been recorded for this enquiry.";
  if (code === "P1002") return "This sale property is already sold.";
  if (code === "22023") {
    return "The deal could not be saved because the enquiry, property, or amounts are no longer valid.";
  }
  return "Unable to record the deal. Check the enquiry and try again.";
}

export function dealUpdateErrorMessage(code: string | undefined): string {
  if (code === "22023") {
    return "The deal could not be saved because it no longer exists or the amounts are invalid.";
  }
  if (code === "42501") return "You do not have permission to update this deal.";
  return "Unable to update the deal. Please try again.";
}
