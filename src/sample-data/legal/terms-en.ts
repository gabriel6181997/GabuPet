import { type LegalDocument } from "@/legal/legal-document";

// microCMS につなぐまでの仮の本文。デザインカンプの文章をそのまま入れている
export const termsEn: LegalDocument = {
  effectiveDate: "Effective: ○○ ○, 2027",
  notice:
    "This English version is provided for reference. If there is any difference between the Japanese and English versions, the Japanese version prevails.",
  summary: [
    "GabuPet is an app for recording your dog’s or cat’s health and getting reminders. It does not diagnose illness.",
    "Your records belong to you. We use them only as needed to provide the service.",
    "AI scanning of certificates can make mistakes. Always check the results before saving.",
    "You can delete your account in the app at any time, and your data will be deleted.",
  ],
  sections: [
    {
      title: "Article 1 (About these Terms)",
      blocks: [
        {
          type: "paragraph",
          text: "These Terms of Use (the “Terms”) set out the conditions for using the app “GabuPet” (the “Service”) provided by the operator of GabuPet (the “Operator”).",
        },
        {
          type: "paragraph",
          text: "Anyone who uses the Service (a “User”) must agree to these Terms and the Privacy Policy before using it.",
        },
      ],
    },
    {
      title: "Article 2 (Accounts)",
      blocks: [
        {
          type: "paragraph",
          text: "Users create an account with a LINE, Apple, or Google account, or with an email address. Please register accurate information.",
        },
        {
          type: "paragraph",
          text: "Users are responsible for managing their account. Accounts may not be used by, or transferred to, anyone else.",
        },
        {
          type: "paragraph",
          text: "Users under 16 must have a parent or guardian’s consent to use the Service.",
        },
      ],
    },
    {
      title: "Article 3 (What the Service offers)",
      blocks: [
        {
          type: "paragraph",
          text: "The Service lets you record your pet’s profile, vaccines, medicine, weight, grooming, and vet notes (condition logs and vet visits), and receive reminders.",
        },
        {
          type: "paragraph",
          text: "The certificate scanning feature uses AI to read a photo of a vaccination certificate and fill in fields such as the vaccination date and vaccine type.",
        },
      ],
    },
    {
      title: "Article 4 (Not a substitute for veterinary care)",
      blocks: [
        {
          type: "paragraph",
          text: "The Service is for recording and reminders. It does not provide veterinary diagnosis, treatment, or advice. If you have any concerns about your pet’s health, always consult a veterinarian.",
        },
        {
          type: "paragraph",
          text: "AI scanning results may contain errors. Please check the content yourself before saving.",
        },
        {
          type: "paragraph",
          text: "Reminders may not arrive, or may be delayed, depending on your device settings or connection. Don’t rely on reminders alone for important dates.",
        },
      ],
    },
    {
      title: "Article 5 (Fees)",
      blocks: [
        {
          type: "paragraph",
          text: "The Service is currently free to use.",
        },
        {
          type: "paragraph",
          text: "If paid features are introduced in the future, we will explain the price and details in the app in advance. You will not be charged unless you sign up for them.",
        },
      ],
    },
    {
      title: "Article 6 (Prohibited conduct)",
      blocks: [
        {
          type: "paragraph",
          text: "Users must not:",
        },
        {
          type: "list",
          items: [
            "Violate any law, or act against public order or morality",
            "Use another person’s account or impersonate someone else",
            "Place an excessive load on the Service’s servers or network, or interfere with its operation",
            "Reverse-engineer, modify, or copy the Service without authorization",
            "Upload photos or information that infringe others’ rights (copyright, publicity rights, privacy, etc.)",
            "Engage in any other conduct the Operator has reasonable grounds to consider inappropriate",
          ],
        },
      ],
    },
    {
      title: "Article 7 (Your data)",
      blocks: [
        {
          type: "paragraph",
          text: "Rights to the records and photos Users register in the Service (“User Data”) belong to the User.",
        },
        {
          type: "paragraph",
          text: "The Operator handles User Data only as needed to provide, maintain, and improve the Service. Details are set out in the Privacy Policy.",
        },
      ],
    },
    {
      title: "Article 8 (Changes, suspension, and termination)",
      blocks: [
        {
          type: "paragraph",
          text: "The Operator may change the Service or suspend it temporarily for maintenance or outages.",
        },
        {
          type: "paragraph",
          text: "If the Operator ends the Service, it will notify Users in the app or by other means with reasonable advance notice.",
        },
      ],
    },
    {
      title: "Article 9 (Deleting your account)",
      blocks: [
        {
          type: "paragraph",
          text: "Users can delete their account at any time from Settings → Account → Delete account in the app.",
        },
        {
          type: "paragraph",
          text: "Deleting your account deletes all your pets and records, and this cannot be undone.",
        },
        {
          type: "paragraph",
          text: "The Operator may suspend or delete an account if a User violates these Terms and does not correct the issue when asked.",
        },
      ],
    },
    {
      title: "Article 10 (Liability)",
      blocks: [
        {
          type: "paragraph",
          text: "The Operator strives to provide the Service safely, but cannot promise it will be completely free of bugs or errors.",
        },
        {
          type: "paragraph",
          text: "If a User suffers damage in connection with the Service due to the Operator’s intent or gross negligence, the Operator will compensate for that damage.",
        },
        {
          type: "paragraph",
          text: "If a User suffers damage due to the Operator’s negligence (excluding gross negligence), the Operator will compensate only for direct and ordinary damages.",
        },
        {
          type: "paragraph",
          text: "The Operator is not liable for damage caused by outages of services provided by others, such as LINE, Apple, or Google, where the Operator is not at fault.",
        },
      ],
    },
    {
      title: "Article 11 (Intellectual property)",
      blocks: [
        {
          type: "paragraph",
          text: "Rights to the Service’s design, illustrations, text, and other content belong to the Operator or the rightful owners. They may not be reproduced or republished without the Operator’s permission.",
        },
      ],
    },
    {
      title: "Article 12 (Changes to these Terms)",
      blocks: [
        {
          type: "paragraph",
          text: "The Operator may change these Terms in accordance with the provisions of the Civil Code of Japan on standard terms.",
        },
        {
          type: "paragraph",
          text: "When doing so, the Operator will notify Users in the app or by other means of the revised content and its effective date before it takes effect. Changes that are disadvantageous to Users will be announced with sufficient notice.",
        },
      ],
    },
    {
      title: "Article 13 (Contact)",
      blocks: [
        {
          type: "paragraph",
          text: "You can contact us from Settings → Contact us in the app. The Operator will contact Users via in-app notices or by email to the registered address.",
        },
      ],
    },
    {
      title: "Article 14 (Governing law and jurisdiction)",
      blocks: [
        {
          type: "paragraph",
          text: "These Terms are governed by the laws of Japan.",
        },
        {
          type: "paragraph",
          text: "The district court with jurisdiction over the Operator’s address shall be the exclusive court of first instance for any dispute relating to the Service, unless the law provides for exclusive jurisdiction elsewhere.",
        },
      ],
    },
  ],
  closing: null,
};
