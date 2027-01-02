import { type LegalDocument } from "@/legal/legal-document";

// microCMS につなぐまでの仮の本文。デザインカンプの文章をそのまま入れている
export const privacyEn: LegalDocument = {
  effectiveDate: "Effective: ○○ ○, 2027",
  notice:
    "This English version is provided for reference. If there is any difference between the Japanese and English versions, the Japanese version prevails.",
  summary: [
    "We use your name, email, and your pet’s records to provide records and reminders.",
    "We never sell your personal information, and we don’t share it without your consent.",
    "We use services from US-based providers to store data and for AI scanning (Sections 6 and 7).",
    "We do not save the name or address shown on a certificate photo as scan results.",
  ],
  sections: [
    {
      title: "Introduction",
      blocks: [
        {
          type: "paragraph",
          text: "The operator of GabuPet (the “Operator”) handles Users’ personal information in the app “GabuPet” (the “Service”) appropriately, in accordance with Japan’s Act on the Protection of Personal Information (the “APPI”) and other laws.",
        },
      ],
    },
    {
      title: "1. Operator",
      blocks: [
        {
          type: "paragraph",
          text: "The Service is operated by Gabriel, an independent developer. The Operator’s address will be provided without delay upon request.",
        },
        {
          type: "paragraph",
          text: "See Section 14 for how to contact us.",
        },
      ],
    },
    {
      title: "2. Information we collect",
      blocks: [
        {
          type: "paragraph",
          text: "We collect the following information:",
        },
        {
          type: "list",
          items: [
            "Account information: your name, email address, profile photo, and the user identifier received from the service you signed in with (LINE, Apple, or Google)",
            "Pet information and records: name, species, date of birth, microchip number, and records of vaccines, medicine, weight, grooming, and vet notes",
            "Photos: photos of your pet and of vaccination certificates (a certificate may show the owner’s name and address)",
            "Device and usage information: device type, OS and app version, error logs, and information needed to deliver notifications",
            "Inquiries: the inquiry type and message, attached screenshots, reply-to email address, app version, and device type",
          ],
        },
      ],
    },
    {
      title: "3. How we use information",
      blocks: [
        {
          type: "paragraph",
          text: "We use the information we collect to:",
        },
        {
          type: "list",
          items: [
            "Provide the Service (saving and showing records, reminders, transferring data when you change devices, etc.)",
            "Provide the certificate scanning feature",
            "Verify identity and prevent misuse",
            "Respond to inquiries and send important notices",
            "Investigate bugs and improve the Service (including statistical analysis of data that can’t identify individuals)",
          ],
        },
      ],
    },
    {
      title: "4. Certificate scanning",
      blocks: [
        {
          type: "paragraph",
          text: "When you use the scanning feature, the photo of the certificate is sent to an AI provider (Anthropic, PBC).",
        },
        {
          type: "paragraph",
          text: "We read only vaccine information such as the vaccination date, vaccine type, next due date, and animal hospital. We do not save the owner’s name or address shown on the certificate as scan results.",
        },
        {
          type: "paragraph",
          text: "The scanned certificate photo is kept with the vaccine record you save. Kept photos can be replaced or deleted at any time.",
        },
        {
          type: "paragraph",
          text: "We use this service under terms where the images sent are not used to train AI.",
        },
      ],
    },
    {
      title: "5. Sharing with third parties",
      blocks: [
        {
          type: "paragraph",
          text: "We do not provide personal data to third parties without your consent, except in the cases below. We never sell personal data.",
        },
        {
          type: "list",
          items: [
            "When required by law",
            "When necessary to protect a person’s life, body, or property and it is difficult to obtain consent",
            "When necessary to cooperate with a national agency carrying out duties prescribed by law",
            "When we entrust part of our operations to service providers as described in Section 6",
          ],
        },
      ],
    },
    {
      title: "6. Service providers",
      blocks: [
        {
          type: "paragraph",
          text: "We entrust the handling of personal data to the following providers, to the extent needed to provide the Service. We choose providers after confirming they manage information to the same standard as we do.",
        },
        {
          type: "list",
          items: [
            "Supabase, Inc. (US): storing accounts and data",
            "Anthropic, PBC (US): reading vaccination certificates, and summarizing inquiry messages so we can review them (not used to train AI)",
            "Resend, Inc. (US): sending email",
            "Google LLC (US): receiving and storing inquiries (Gmail)",
          ],
        },
        {
          type: "paragraph",
          text: "Sign-in uses the authentication systems of LY Corporation, Apple Inc., and Google LLC. Their handling of information is governed by their own privacy policies.",
        },
      ],
    },
    {
      title: "7. Transfers to third parties outside Japan",
      blocks: [
        {
          type: "paragraph",
          text: "The providers in Section 6 are located in the United States. In accordance with Article 28 of the APPI, we provide the following information and obtain your consent before providing personal data to them.",
        },
        {
          type: "list",
          items: [
            "Country: United States of America",
            "Personal information protection system in the US: please see “Survey of Personal Information Protection Systems in Foreign Countries (United States)” published by Japan’s Personal Information Protection Commission.",
            "Measures taken by the providers: each provider takes measures to protect personal information, such as encrypting data in transit and at rest and restricting access.",
          ],
        },
      ],
    },
    {
      title: "8. Information sent from your device to third parties",
      blocks: [
        {
          type: "paragraph",
          text: "The Service currently does not use mechanisms (such as third-party SDKs) that send information from your device to providers other than the Operator for advertising or behavioral analysis. If we introduce any, we will publish the information sent, the recipient, and the purpose in this policy in advance.",
        },
      ],
    },
    {
      title: "9. Security measures",
      blocks: [
        {
          type: "paragraph",
          text: "We take measures such as the following to prevent leaks of personal data. Details will be provided without delay upon request.",
        },
        {
          type: "list",
          items: [
            "Encryption of data in transit and at rest",
            "Required sign-in and access controls so only you can see your data",
            "Two-factor authentication on the Operator’s accounts and restricted access to admin tools",
            "Reviewing the data protection laws of the country before using providers outside Japan",
          ],
        },
      ],
    },
    {
      title: "10. Retention and deletion",
      blocks: [
        {
          type: "paragraph",
          text: "We keep personal data only as long as needed for the purposes of use. When you delete your account, we delete your account and all records and photos. Data remaining in backups is deleted within a set period.",
        },
      ],
    },
    {
      title: "11. Requests for disclosure, correction, and suspension of use",
      blocks: [
        {
          type: "paragraph",
          text: "You may request notification of the purpose of use, disclosure (including records of provision to third parties), correction, addition, or deletion, suspension of use or erasure, and suspension of provision to third parties for the personal data we hold about you.",
        },
        {
          type: "paragraph",
          text: "We accept requests via the contact in Section 14 and respond without delay in accordance with the law after verifying your identity. Disclosure is generally provided electronically. There is no fee.",
        },
        {
          type: "paragraph",
          text: "You can change your name, profile photo, and email address, or delete your account, at any time from Settings → Account in the app.",
        },
      ],
    },
    {
      title: "12. Users under 16",
      blocks: [
        {
          type: "paragraph",
          text: "Users under 16 must obtain a parent or guardian’s consent before using the Service.",
        },
      ],
    },
    {
      title: "13. Changes to this policy",
      blocks: [
        {
          type: "paragraph",
          text: "We may change this policy to reflect changes in law or the Service. For significant changes, we will notify you in the app before they take effect and obtain your consent again where necessary.",
        },
      ],
    },
    {
      title: "14. Contact",
      blocks: [
        {
          type: "paragraph",
          text: "For questions or complaints about how we handle personal information, or to make a request under Section 11, contact us from Settings → Contact us in the app.",
        },
      ],
    },
  ],
  closing: null,
};
