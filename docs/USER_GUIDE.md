# Chennai Real Estates: website user guide

This guide is for people looking for property and for the broker who manages listings and enquiries. It describes the features in the current project files, including work that may not yet be deployed. Screen details may change as the website develops.

**Important:** Property information, prices and availability can change. Confirm details with the broker before making a decision. An enquiry is not a booking, and the website does not automatically arrange a visit.

## Part A — Customer guide

### 1. What the website offers

Chennai Real Estates is a property catalogue and enquiry website for homes and other properties in and around Madipakkam. You can browse properties offered for sale, rent or lease, explore areas and ask the broker for information. The broker can help explain the listing and arrange the next conversation or visit with you directly.

You do not need an account to browse or send an enquiry. You may use the **Contact** page or a form on a property page. Phone and email contact details currently shown on the site are placeholders and need to be replaced before launch. A WhatsApp option appears only when it has been configured.

### 2. Exploring the home page

The main navigation contains **Home**, **Areas**, **How it works** and **Contact**. On a smaller screen, open the navigation menu to see the links. **Areas** stays highlighted while you are browsing an area or a property.

The home page has a **Featured properties** section and **Popular localities**. Select **Explore Areas** to browse the area directory, or choose an area to explore its guide and listings. Choose **Contact** when you want to ask the broker a general question, or **How it works** to read the three-step process.

### 3. Browsing and searching properties

1. Select **Areas** in the navigation or **Explore Areas** on the home page.
2. Select an area card to open that area's property list.
3. Browse the property cards. A card can show the title, area, transaction type, price, status and available facts such as configuration or size.
4. Select a property to open its full details.
5. To narrow the list, enter or choose any of the filters below and select **Apply filters**. Select **Clear filters** to return to the area's full list.

| Filter | What it means |
|---|---|
| **Locality or keyword** | Search using a place, property title, ID or a landmark mentioned in a listing. |
| **Transaction** | Choose sale, rent or lease. |
| **Property category** | Choose apartment, independent house, villa or plot. |
| **Property type** | Choose a layout such as 1 RK or 2 BHK. |
| **Facing** | Choose a listed direction. Confirm what the direction refers to with the broker. |
| **Minimum price (₹)** / **Maximum price (₹)** | Set a price range. The amount is the listed sale price, monthly rent or lease amount, depending on the transaction. |

If no properties match, widen or clear the filters. There is no separate sorting control or page-by-page browsing control in the current area listings. Availability should always be confirmed with the broker.

### Browsing areas

Select **Areas** in the navigation to browse the available neighbourhoods. Each card shows the area name and its number of public listings. Enter a locality name or pincode and select **Search areas**; use **Clear** to see all areas again. Select an area card to open its guide, highlights and available properties.

On the area page, use the filters described above; the area itself is fixed by the page you opened. The page shows how many properties are available and how many match your filters. Select a property card to read its details and send an enquiry to the broker. Area property counts reflect public listings. If an area has no public listings yet, the page says so and links back to all areas.

### 4. Understanding a property page

The details shown depend on what was supplied for that listing. A blank or missing item does not mean the answer is zero or that a feature is absent; ask the broker.

| Detail | Plain-English meaning |
|---|---|
| **Property ID** | The listing's permanent reference. Use it when asking the broker about the property. |
| **Property category** | Whether the listing is an apartment, house, villa or plot. |
| **Property type / configuration** | A layout such as **2 BHK**: two bedrooms, a hall and a kitchen. **1 RK** describes one room and a kitchen. |
| **For sale / rent / lease** | The kind of transaction offered. A lease is an arrangement under agreed terms and period; ask the broker about its payment and conditions. |
| **Price** | The listed sale price, monthly rent or lease amount. A negotiable note appears when supplied; confirm the current amount and terms. |
| **Area / locality** | The neighborhood named for the listing. |
| **Built-up area** | The stated constructed area, generally including walls; confirm the measurement. |
| **Carpet area** | The stated usable area within the property; ask how it was measured. |
| **UDS** | Undivided share of land associated with an apartment, when supplied. |
| **Bedrooms / bathrooms and floor** | The listed room counts and floor information. |
| **Facing** | A listed direction such as east or north; confirm whether it refers to the entrance or another part of the property. |
| **Furnishing, building age, lift and parking** | Details supplied about fittings, age and facilities. |
| **Features, description and landmark** | Additional information provided for visitors. |
| **Approval / verification** | An approval status may be shown, and sample listings are marked unverified. Check any approval warning and current details with the broker. |
| **Brokerage** | A broker's service fee for helping with a transaction, where terms are supplied. Confirm the amount and conditions. |
| **Status** | **Available** or **Under offer** can be displayed publicly. Both should be confirmed with the broker. |

Some listings can have an independent broker reference. That is different from the public property ID and is not shown as the public listing reference. Property images are currently illustrative; they are not a promise of photographs of the actual property.

### 5. Contacting the broker

Use **Contact** for a general enquiry. For a question about one listing, open the property and use its enquiry form; the property reference is attached to the enquiry. If a WhatsApp link is available, you can use it to open a message addressed to the configured number. Phone and email links depend on correct contact details being configured.

A general enquiry describes what you are looking for without selecting a particular property. A property enquiry identifies a listing as well as your message. You can enquire about more than one property by opening each relevant property and sending a separate enquiry. Rapid repeated submissions for the same property may be rejected; wait before trying again.

Enquiries made with the same phone number are kept together under one broker-side customer record, so the broker can see your earlier and later requests in one place. Each enquiry still keeps its own property, message, status and notes; sending a second enquiry does not overwrite the first. Giving a different name or email does not create a separate customer if the phone number is the same.

### 6. Sending an enquiry

1. Open **Contact** for a general question, or open a property and find its enquiry form.
2. Enter **Your name** and **Phone number**.
3. Enter **Email address** if you want to provide one; it is optional.
4. Under **What are you looking for?**, describe your needs or question. On a property page a starting message may already be filled in; you may edit it.
5. Select **Send enquiry** and wait while the button says **Sending…**.
6. Look for **Enquiry sent**. If you see an error, correct the highlighted fields or try again as explained below.

Your name must contain 2–120 characters after leading and trailing whitespace is trimmed. Your phone number must contain 10–15 digits; formatting characters are ignored. An optional email must have a valid email shape and be no longer than 254 characters. Your message must contain 10–4,000 characters after leading and trailing whitespace is trimmed. If the form asks you to check a field, follow the message beside it. JavaScript must be available for this form; if it does not become ready, use a configured contact method instead.

The broker receives the name, phone, optional email, message and, for a property enquiry, the selected property reference. An unavailable property may produce a message asking you to call the broker. A repeated enquiry may ask you to wait before trying again. Your entered information remains on the form after either success or failure; check the message before sending again. A successful submission does not guarantee an immediate response or a booking.

### 7. From searching to a visit

```mermaid
flowchart TD
  A[Visit the website] --> B[Browse properties]
  B --> C[Open a property and read its details]
  C --> D[Send an enquiry on the website]
  D --> E[Broker receives the enquiry]
  E --> F[Broker and customer communicate directly]
  F --> G[Discuss details and arrange a visit outside the website]
```

The website collects the enquiry; the broker and customer arrange any visit separately.

### 8. Customer questions

**Do I need an account?** No account is required to browse or enquire.

**How do I contact the broker?** Use the enquiry form, or a configured phone, email or WhatsApp option. Confirm that contact details have been set up before relying on them.

**Can I enquire about several properties?** Yes. Open each listing and send an enquiry for it. Enquiries using the same phone number appear together under your customer record for the broker, but each enquiry keeps its own details. Wait if the website rejects a rapid duplicate.

**What happens next?** The enquiry is made available to the broker, who can contact you using the details supplied. No response time is guaranteed by the form.

**What if a listing is no longer available?** It may disappear from the catalogue or the form may report that it is unavailable. Ask the broker about alternatives.

**How do I identify a listing?** Give the broker its property ID and title.

**Is an enquiry a booking?** No. It does not reserve a property or schedule a visit.

**Is the price negotiable?** A listing may say so; confirm the amount and terms with the broker.

**What is brokerage?** It is a broker's service fee. Ask the broker to explain the applicable terms.

**Can I arrange a visit?** Discuss a suitable time directly with the broker; the website does not book it automatically.

## Part B — Broker and administrator guide

### 9. The broker dashboard

The admin area is for authorized broker accounts. It is separate from the public website and provides property and enquiry management. Its navigation includes **Dashboard**, **Properties**, **Add Property**, **Leads / Enquiries**, **Customers**, **Deals** and **Areas**.

The dashboard shows saved property records and enquiry information. Its financial summary shows the number of deals, cumulative brokerage received and the balance due; **Recent deals** lists the associated enquiry, customer, property, closing date, deal value, received amount and payment status. “Revenue this month” counts brokerage received on deals closed in the current Indian calendar month, even if a later receipt is recorded against that deal; it is not a dated payment ledger.

To record a deal, open a non-demo enquiry linked to a property and select **Converted**. New live conversions require a recorded deal. Enter the agreed deal value, brokerage due and received, closing date, and any receipt reference or notes. Brokerage due is your fee for the deal, not part of the sale price; brokerage received is the part of that fee collected so far and cannot be greater than the amount due. The form shows the property's recorded brokerage terms, keeps the suggested percentage fee in step with the agreed price until you edit the due amount yourself, and displays the derived payment status and outstanding balance as you type. Amounts accept rupees with up to two decimal places; commas, a leading ₹ or Rs, and surrounding spaces are accepted and normalized before saving, while percentages must be entered as the rupee amount. Validation is checked field by field, so an invalid date is no longer reported as an amount error. Review the final amounts before saving. The enquiry becomes converted and the property becomes sold for a sale, or unavailable for a rental or lease. An already-sold sale property cannot be closed again. Each enquiry can have one recorded deal, and an enquiry with a deal cannot be reopened or reassigned to another property.

### 9.1 Managing deals

Open **Deals** in the admin navigation to see every closed deal in one workspace. The summary shows the number of deals, brokerage received this month, total brokerage received and the outstanding balance. The table lists each deal's customer, property, closing date, deal value, brokerage due, received amount, balance and payment status. Search matches the deal or enquiry ID, customer, property or receipt reference; filter by **Pending**, **Partially paid** or **Paid**, and sort by closing date, deal value or received amount. Pages hold up to 25 matching deals, and **Clear filters** returns to the full newest-first list.

Select **Manage** on a deal to update its deal value, brokerage due, brokerage received, closing date, receipt reference or notes. Later brokerage collections are recorded by increasing the cumulative **Brokerage received** amount; the payment status and balance update automatically, and a **Paid** status means received equals due. The linked enquiry, customer and property cannot be changed here. Saving adds a **Deal updated** entry to the enquiry history. The table stores one cumulative received amount per deal, so there is no receipt-by-receipt payment history, and monthly revenue remains attributed to the deal's closing month.

Other dashboard cards include:

| Dashboard card | What it counts |
|---|---|
| **Total properties** | All saved property records, including drafts. |
| **Available** | Properties marked available. |
| **Under negotiation** | Properties marked under offer. |
| **Closed** | Properties marked sold/closed. |
| **New enquiries** | Enquiries marked New, including labeled demo enquiries. |
| **Pending enquiries** | Enquiries marked New, Contacted or Visit scheduled; it is not a count of every possible open status. |
| **Scheduled visits** | Enquiries marked Visit scheduled; this is not an automatic booking calendar. |

Recent properties show up to five listings ordered by their last updated date. Select a property title or **Edit** to open it, or choose **View all**. If there are no properties, the list says so. Recent enquiries include labeled sample enquiries. Sample properties stored in the catalogue are included in property counts. If data cannot load, the admin page displays an error with a retry option.

### Enquiry notifications

When the notification feature is configured, the bell in the admin header shows a badge when there are unread enquiry notifications. Select it to open the notification panel. Unread general and property enquiries appear there while you work; the panel refreshes periodically while the tab is visible. An item may be labelled **New customer** when that enquiry created the customer record, or **Existing customer** when the same phone had already enquired. Older notifications may have no label. Select **Open enquiry** to mark that notification as read and open its lead. You can instead choose **Mark as read** on one item or **Mark all as read** for all unread items. A notification disappears from the panel as soon as it is marked read, and read notifications are not listed again. Opening the panel alone does not mark anything read. Read state is shared between broker accounts.

The panel lists up to 20 of the most recent unread notifications; the badge counts all unread notifications. If the panel says you are all caught up, there are no unread notifications. If it cannot load or save, follow the error message and retry. Notifications are in-app only: no email, WhatsApp, SMS or push alert is sent.

Open **Areas** to search the saved localities and see total and public listing counts. Choose **Add Area** to enter a name, URL slug, PIN code, summary, description and optional highlights and parent area. Use **Edit** to change an area, or mark it active or inactive using its status control. Inactive areas are hidden from public area navigation. Read the save feedback; an error means the change was not saved, while a refresh warning means it was saved but some pages may need refreshing. There is no area delete control. If no areas appear, clear the search or add an area. Changing an area URL also changes its public link; update any external links.

### 10. Logging in and out

1. Open the broker login page at `/admin/login` or select **Broker login** from the site.
2. Enter your authorized email and password and select **Sign in**.
3. A successful broker login opens the dashboard or the admin page you originally requested.
4. If sign-in fails, check the details and try again. If the account does not have broker access, contact the person who administers access.
5. Use **Logout** in the admin area when finished. If your session expires, sign in again when prompted.

Never share credentials or enter them into an unfamiliar page.

### 11. Understanding property management

Open **Properties** to see the broker's listings. The desktop table and smaller-screen cards show details such as ID, title, locality, transaction, price, status and verification. Use search and the transaction, locality, type and status filters to find a listing; **Clear filters** removes the selections. Use the view control to inspect a summary, or the edit control to change a listing. Select **Add Property** for a new one.

The list's status control saves a change after confirmation. Moving a listing to a nonpublic status warns that it will no longer appear on the public website. If the save fails, read the feedback and retry; the displayed status should reflect saved information, not an unconfirmed selection.

### 12. Adding a property

1. Choose **Add Property**.
2. Complete the required fields marked on the form, checking the area and transaction type carefully.
3. Add available specifications, pricing, legal/verification information and brokerage terms. Leave unknown optional details blank rather than guessing.
4. Review the customer-visible text for accuracy and confidential information.
5. Choose **Save as Draft** to keep the listing private, or **Publish Listing** to make an available listing public. Wait for the save message.
6. On success, note the generated property ID. Use the offered **Edit** link or **Property list** link to continue. If a field is rejected, correct the message and try again; a failed save is not a successful listing.

#### Basic information

| Field | Required? | What to enter / example | Visibility |
|---|---|---|---|
| **Property title** | Yes | A clear title, at least five characters; e.g. “Two-bedroom apartment”. | Public. |
| **Short summary** | Yes | At least ten characters describing the listing. | Shown on cards. |
| **Transaction type** | Yes | Sale, rent or lease. | Public. |
| **Property category** | Yes | Apartment, independent house, villa or plot. | Public. |
| **Configuration** | Optional | A layout such as 2 BHK; leave unspecified for a plot where appropriate. | Public when supplied. |
| **Locality** | Yes | Select the area that the property belongs to. | Used for public location and area pages. |
| **Locality display name** | Yes when creating | A specific display locality, for example a neighborhood within the selected area. | Public. |
| **Address** | Optional | Street and building details. | Broker workspace only. |
| **Landmark** | Optional | A nearby landmark you are comfortable displaying. | Public when supplied. |
| **Private broker description** | Yes | Broker-only notes about the property; at least 20 characters in the form. | Private to the broker workspace. |
| **Public description** | May be left blank | A separate description suitable for customers. | Public. It is not automatically copied from the private description. |
| **Features** | Optional | Comma-separated features, such as covered parking and lift. | Public. |

Do not put owner contact details, private addresses, private references or other confidential information into the title, summary, public description, landmark or features. Review any information that customers can see before publishing.

#### Property specifications

These fields are optional unless the form reports otherwise. **Bedrooms** and **Bathrooms** (for example `2` and `1`); **Built-up area**, **Carpet area** and **UDS** in square feet (for example `900`, `750` and `400`); **Floor** (for example “Second floor”); **Facing** (for example East); **Building age** in years (for example `10`); **Lift** (Yes, No or not specified); **Parking** (for example “Covered parking”); and **Furnishing** (unfurnished, semi-furnished or furnished) can appear on the public detail page when supplied. **Total floors** (for example `4`) can be recorded but is not currently displayed on that page. Built-up area must be greater than zero when entered. Enter accurate values and confirm the units.

#### Pricing, verification and brokerage

| Field | Required? | Guidance |
|---|---|---|
| **Sale price (INR)**, **Monthly rent (INR)** or **Lease amount (INR)** | Yes | The label depends on transaction type. Enter an amount greater than zero; it is displayed to customers. |
| **Security deposit (INR)** | Optional for rent/lease | Enter the agreed amount, for example `100000`, if applicable. It is not currently displayed on the public detail page. |
| **Price negotiable** | Optional checkbox | Shows a negotiable note on the public listing. |
| **Approval status** | Select as appropriate | Choose Approved, Unapproved or Not applicable based on evidence; it can be visible publicly. |
| **Verification status** | Select as appropriate | Sample / unverified or Broker confirmed. A sample listing cannot be marked approved. |
| **Last verified** | Required for Broker confirmed | Choose the date on which the broker verified the information. |
| **Brokerage terms** | Optional | Free-form terms, for example `2%`; confirm before displaying or sharing them. |
| **Brokerage type** / **Brokerage value** | Optional | If deliberately using percentage or fixed terms, supply the corresponding value; do not assume free-form text has filled these fields. |
| **Feature this listing** | Optional checkbox | Marks the listing for featured presentation; it does not guarantee a homepage position. |
| **Property images** | Preview only | Selected files preview in the browser. They are not uploaded or saved. |

Verification and approval are different from whether a listing is available. Publishing does not prove approval, and unapproved public listings are marked accordingly. Review legal details with the appropriate professional when needed.

### 13. Editing a property

1. Open **Properties** and locate the record using search or filters.
2. Select its edit control or title.
3. Change the fields you intend to update. The listing's permanent ID stays the same.
4. Choose **Save changes** to retain its current availability status. Choose **Publish Listing** or **Save as Draft** only when you intend to change that status.
5. Read the confirmation or error, then return to **Property list** or **Properties** and check the result.

Fields that are not presented for editing are preserved. Private and public descriptions remain separate. If the property is no longer offered, choose an appropriate availability status from the property list as described below. The website has no hard-delete control in this workflow.

### 14. Property availability statuses

| Broker label | Meaning / when to use | Public visibility and enquiries |
|---|---|---|
| **Draft** | Work in progress or withdrawn from publication. | Hidden; public enquiries for that listing are rejected. |
| **Available** | Offered for enquiry. | Visible and eligible for enquiries. |
| **Under negotiation** | A discussion or offer is in progress. | Still visible; the public label is **Under offer**, and enquiries are accepted. |
| **Closed** | The listing has been marked sold/closed. | Hidden; public enquiries are rejected. |
| **Unavailable** | Temporarily or otherwise not offered. | Hidden; public enquiries are rejected. |

To change one, choose the status in **Properties** and confirm the dialog. Selecting **Cancel** leaves the prior status. A scheduled customer visit does not automatically change property availability, and a status change does not change legal approval.

### 15. Managing enquiries

1. Open **Leads / Enquiries**.
2. Look for **New** enquiries, or use the search box and **Status**, **Source** and property filters. Search accepts a customer name, phone, email, lead ID, message, property ID, property title or locality. It also matches the current customer record's name, phone and email.
3. Choose the view control on a row to open its details. On smaller screens, use the card's view control.
4. Select **Clear filters** if you cannot find an expected record.

The list shows a lead ID, customer name and phone, interested property or general enquiry, source, enquiry date and lead status. Search and filters cover the full saved history. Use **Previous** and **Next** to move through pages of up to 25 matching enquiries; the screen shows the page, matching count and total count. Changing a search or filter returns to the first page; your choices remain in place when you move between pages. If enquiries arrive or change while you browse, page contents can shift; search for a specific lead ID if needed. If loading fails, use **Retry**. A **Demo** label identifies sample enquiries. Demo records are read-only: do not treat them as real customers.

### 16. Lead details and statuses

The details view shows contact information, source, created date, interested property, original message, **Lead status**, **Internal notes** and **Activity history**. If a property is linked, **Open property record** takes the broker to it. A general enquiry has no selected listing. Contact details follow the current customer record, so a corrected name, phone or email appears on every linked enquiry; the original message is not rewritten. When the enquiry is linked to a customer, an **Existing customer** control opens that customer's full history.

| Lead status | Practical meaning |
|---|---|
| **New** | Awaiting a first response. |
| **Contacted** | The customer has been contacted. |
| **Visit scheduled** | A visit has been arranged with the customer. |
| **Negotiation** | Price or terms are being discussed. |
| **Converted** | The enquiry became a completed deal. |
| **Closed / lost** | The enquiry did not proceed. |

To update a non-demo enquiry, open it and select a value under **Lead status**. Other statuses save without a separate Save button. Selecting **Converted** instead opens the deal form described in section 9; the status changes only after the deal is saved. Wait for feedback and check the saved status. A conflicting or failed update asks you to refresh or retry. For ordinary status changes, the website reports a warning if the status saved but its history entry could not be recorded. Deal conversion records its activity together with the deal and property status. Status changes do not automatically notify the customer.

### Customer records and enquiry history

Open **Customers** to see one broker-side record per normalized phone number. The list shows the customer name, phone, email, number of enquiries, active enquiries and the latest enquiry and activity. Enter a name, phone number, email or customer ID in the search box, choose a sort order such as **Latest enquiry**, **Latest activity**, **Newest customer** or **Name**, and use **Previous** and **Next** to move through pages of up to 25 matching customers. The screen reports the matching and total customer counts. Use **Clear filters** to return to the default view, or **Retry** if loading fails.

Select **Open** (or **Open customer** on a smaller screen) to see a customer's current contact details and complete enquiry history. Enquiries are listed newest first. Each one keeps its own enquiry ID, status, source, date, interested property, original message, internal notes and activity history. **Open enquiry** opens that individual enquiry in the existing **Leads / Enquiries** workspace, where its status and notes are managed; **Open all enquiries** opens the full enquiry list.

To correct a customer's name, phone or email, change the fields under **Customer details** and select **Save customer**. The phone number is how future enquiries are matched to this customer, so enter the number the customer actually uses. If the number already belongs to another customer, the save is rejected rather than combining the two histories. Changing a phone number never merges enquiries, rewrites an original message or changes any enquiry's status. A customer created only from seeded demo enquiries is read-only; a customer with any real enquiry can be edited. If the save message says the details were saved but some pages could not be refreshed, refresh before assuming a display is current.

### 17. Notes and activity history

Use **Internal notes** for useful follow-up context, such as “Customer requested a call after 6 PM,” “Interested in a visit,” “Discussing price,” or “Requested more property information.” Use fictional examples when practicing and record only information needed for the enquiry.

1. Open a non-demo enquiry.
2. Enter a note under **Internal notes** and choose **Add note**.
3. Wait for confirmation; the note then appears with the existing notes. If saving fails, the text remains so you can retry.

Notes are visible in the broker workspace, not public property pages. The current interface does not provide note editing or deletion. The **Activity history** shows dated events such as enquiry receipt, status changes and note additions. A note contains the broker's context; an activity records an event. If an activity cannot be logged after a note or status saves, the site shows a warning. Dates are displayed by the website; confirm any exact appointment time directly with the customer.

### 18. Recommended daily process

This is a suggested working routine, not an automatic workflow:

1. Sign in and review the dashboard and recent property records.
2. Open **Leads / Enquiries** and check New enquiries, ignoring labeled demo records. Open **Customers** when you need every enquiry from the same phone number in one place.
3. Contact each customer using the information provided.
4. Update the lead status and add a concise internal note after the conversation.
5. Arrange any property visit directly, then record **Visit scheduled** when appropriate.
6. Follow up on negotiations and mark the final lead outcome.
7. Review the actual **Properties** list and update availability when the listing changes.

```mermaid
flowchart TD
  A[Open Leads / Enquiries] --> B[Review a non-demo enquiry]
  B --> C[Contact customer outside the website]
  C --> D[Update lead status]
  D --> E[Add an internal note]
  E --> F[Arrange or follow up on a visit directly]
  F --> G[Update the lead and property status when appropriate]
```

## Part C — Shared reference

### 19. Glossary

| Term | Meaning |
|---|---|
| Property ID | Permanent reference for a property listing. |
| Lead ID | Reference for an individual enquiry. |
| Customer | One broker-side contact record, matched by normalized phone number, that can hold several enquiries. |
| Normalized phone | The phone digits used for customer matching after removing formatting and a standard Indian prefix; names and emails are not used for matching. |
| Enquiry history | All enquiries linked to one customer, each with its own property, message, status, notes and activity. |
| WhatsApp reference | A separate broker reference; it is not the public property ID. |
| Rental | An arrangement to rent a property under agreed payment and terms. |
| Lease | An arrangement for a period under agreed terms; ask the broker about payment. |
| Resale | A property offered for sale by an existing owner. |
| Brokerage | The broker's service fee, subject to the agreed terms. |
| BHK | Bedrooms, hall and kitchen; 2 BHK means two bedrooms. |
| UDS | An apartment's undivided share of land, if supplied. |
| Built-up area | Stated constructed area, generally including walls. |
| Facing | A direction stated for the property; confirm what it describes. |
| Property status | Whether the listing is offered, under negotiation or not public. |
| Enquiry / lead | A customer's request and its broker follow-up record. |
| Lead source | How the enquiry was recorded, such as Website form or Property enquiry. |
| Lead status | The broker's record of progress with the customer. |
| Lead note | Broker-only follow-up context. |
| Activity history | Dated events recorded against an enquiry. |
| Demo listing or enquiry | Sample information for demonstration, not necessarily a real offering or customer. |

### 20. Important limitations

- An enquiry does not reserve a property or book a visit. Availability, prices, negotiability, approval and missing details require broker confirmation.
- Property images are illustrations; files selected in the broker form are previews and are not uploaded.
- Property counts include any sample properties stored in the catalogue; confirm which records are real before relying on the figures.
- Demo enquiries are labeled and read-only; do not treat them as real customer requests. A customer derived only from seeded demo enquiries is also read-only, while a customer with any real enquiry can be edited.
- Customer records are matched by phone number only. Two customers are not merged automatically, and an ambiguous number is not guessed; correct a phone number in **Customers** if needed. Verify the target environment and its customer data before relying on it for live work.
- Contact details must be configured correctly before customers can rely on the phone, email or optional WhatsApp links.
- The site does not offer a customer appointment calendar, saved-property account, external notification alerts or a property-delete control in the described workflows.

### 21. Troubleshooting for customers

| Problem | What to try |
|---|---|
| A page does not open | Check your connection and try again. If it continues, contact the broker or website administrator through a verified contact method. |
| No properties appear | Clear filters or choose a broader area. If the catalogue itself fails to load, try again later. |
| A property page is unavailable | It may no longer be offered or its link may be wrong. Ask the broker using the property ID if you have it. |
| The form rejects information | Check highlighted fields, the 10–15 phone digits and the minimum message length. An email is optional but must be valid if entered. |
| Enquiry sending fails or asks you to wait | Read the feedback, wait before retrying, or contact the broker using a verified alternative. Do not assume the enquiry was sent without confirmation. |
| I have enquired before | If you use the same phone number, the broker can see your enquiries together. Mention the earlier property ID so they can find the right one. Each enquiry keeps its own message and status. |
| A contact option does not work | WhatsApp may not be configured, and current contact details are placeholders. Ask the site administrator for a verified contact method. |

### 22. Troubleshooting for brokers

| Problem | What to try |
|---|---|
| Cannot log in | Check your email and password. If the account is denied broker access or sign-in remains unavailable, contact the technical administrator. |
| Session expires | Sign in again; do not share credentials. |
| Property save fails | Read field messages, check required details and verification/approval combinations, and retry. Do not assume a failed save succeeded. |
| Property appears missing | Clear filters, check the actual Properties list and status, and reload if needed. Dashboard counts include all saved records, including drafts and any sample records. |
| Lead list seems empty | Clear filters, search for the lead, or move through the pages. Contact the technical administrator if live data cannot load. |
| Status or note does not save | Wait for feedback, check whether the record is labeled Demo, then refresh or retry as directed. If a warning says the change saved but activity logging failed, do not repeat blindly; check the record and contact the administrator. |
| Customer search seems empty | Clear filters, check the spelling of the name or phone number, and move through the pages. A customer appears only after a linkable enquiry exists. |
| Customer phone save is rejected | The number already belongs to another customer. Check the number, search for the existing customer, and correct the intended record; the site will not merge the histories automatically. |
| Customer is read-only | It is derived only from seeded demo enquiries. A customer with at least one real enquiry can be edited. |
| Area change does not appear | Check the save message, refresh the page and retry if the save failed. If a refresh warning appears, the change was saved; check before repeating it. |

This guide uses diagrams instead of screenshots so it does not include customer information or credentials.
