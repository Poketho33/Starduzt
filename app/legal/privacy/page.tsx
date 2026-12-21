import "server-only";

import Link from "next/link";
import { Metadata } from "next";


export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "This is the privacy policy of Starduzt.",
};

export default function Page() {
    return (
        <main className="pt-35 pb-20 px-8 sm:px-12 md:px-20 flex flex-col gap-8 max-w-250 text-sm">
            <h1 className="font-notable text-lg md:text-2xl">Privacy Policy</h1>
            <p className="text-gray-300 text-sm">Last updated: 11 December 2026</p>

            {/* Intro */}
            <div className="flex flex-col gap-4">
                <p>
                    Thomas Eleveld, acting under the name Starduzt (“Starduzt”, “we”, “our” or “us”), is the data controller responsible for the processing of personal data on the Starduzt website at www.starduzt.dev and related properties (the “Website”), and all services, software, data and materials accessed via the Website (the “Services”, together the “Properties”).
                </p>

                <p>
                    Protecting your personal data is important to us. This Privacy Policy explains what personal data we collect, why and on what legal basis we process it, who receives it, how long we keep it, and what rights you have under the EU General Data Protection Regulation (GDPR). For the rules governing your use of the Properties, please read our{" "}
                    <Link href="/legal/terms" className="underline hover:text-white">
                        Terms of Use
                    </Link>.
                </p>

                <p>
                    We may modify this Privacy Policy at any time. When we do, we will update the "Last updated" date at the top of this page. For material changes, we will make reasonable efforts to notify users via a notice on the Website.
                </p>
            </div>

            {/* 1 */}
            <div className="flex flex-col gap-4">
                <h2 className="text-base font-bold">1. What Personal Data Do We Collect?</h2>
                <p>
                    Protecting your privacy starts with minimizing the data we collect.
                </p>
                <p>
                    1.1 <strong>Account creation:</strong> When you create an account through a single sign-on (SSO) provider (such as Google or GitHub), the SSO provider sends your name, email address, and avatar URL to our authentication system. 
                    Before your account hits the database, your (SSO) name is discarded and replaced with a randomly generated username. 
                    Your email address is stored in the authentication table (kept separate from the public table), is never shown publicly, and is used only for authentication and essential, non-commercial service notices. 
                    Starduzt does not re-sync your profile details from your SSO provider after account creation.
                </p>
                <p>
                    1.2 <strong>Profile data:</strong> Upon account creation, a public profile is created with your generated username and initial avatar (in the public table). 
                    You may voluntarily customize your username, avatar, bio, or favorite titles. 
                    Because profiles are public, anyone using the Properties can view this information. 
                    Avoid putting sensitive or personally identifiable information in your public profile if you wish to remain pseudonymous.
                </p>
                <p>
                    1.3 <strong>Activity data (movies and series):</strong> Your ratings, reviews, comments, watchlists and similar content are linked to your public profile and are visible to other users of the Properties.
                </p>
                <p>
                    1.4 <strong>Technical and log data:</strong> When you access the Properties, our hosting and infrastructure providers automatically process basic technical data such as your IP address, browser type, device information, and request timestamps to deliver pages and protect against abuse.
                </p>
            </div>

            {/* 2 */}
            <div className="flex flex-col gap-4">
                <h2 className="text-base font-bold">2. How and Why We Use Your Data</h2>
                <p>
                    We do not sell your personal data, run targeted advertising, or use profiling algorithms to personalize your feed. 
                    We process personal data only on the following bases under Article 6 GDPR:
                </p>
                <p>
                    2.1 <strong>Providing the Properties (performance of a contract, Art. 6(1)(b)):</strong> We process your authentication data, profile data, and activity data to create and secure your account, display your ratings and favorites, and respond to your support requests.
                </p>
                <p>
                    2.2 <strong>Security, anti-bot protection, moderation and performance (legitimate interests, Art. 6(1)(f)):</strong> We use infrastructure tools (such as Vercel and Neon) to detect and block automated bot abuse, prevent spam or violations of our Terms of Use, maintain database backups, and view aggregated traffic metrics to find performance bottlenecks.
                </p>
                <p>
                    2.3 <strong>Legal compliance (legal obligation, Art. 6(1)(c)):</strong> Where required by Dutch or EU law, we may process or disclose data to comply with valid judicial orders, law enforcement requests, or our obligations under the Digital Services Act.
                </p>
                <p>
                    2.4 <strong>Optional features (consent, Art. 6(1)(a)):</strong> If you enable the option to be featured on the homepage, or load third-party embedded content (Section 7), we do so based on your consent.
                </p>
            </div>

            {/* 3 */}
            <div className="flex flex-col gap-4">
                <h2 className="text-base font-bold">3. Who Receives Your Data?</h2>
                <p>
                    3.1 <strong>Public visibility:</strong> As explained in Section 1, your profile details, ratings, reviews, and lists are publicly accessible on the Website.
                </p>
                <p>
                    3.2 <strong>Infrastructure processors:</strong> We rely on trusted third-party service providers acting as data processors to run the Properties (specifically <strong>Vercel</strong> (hosting, edge delivery, and bot protection) and <strong>Neon</strong> (database hosting and authentication)). They process data only on our instructions and under data processing agreements.
                </p>
                <p>
                    3.3 <strong>Other third parties acting independently:</strong>
                </p>
                    <ul className="list-disc pl-6 flex flex-col gap-2">
                        <li>
                            <strong>SSO Providers (such as Google or GitHub)</strong>, if you sign in with them. They are responsible for their own processing under their own privacy policies.
                        </li>
                        <li>
                            <strong>TMDB</strong>, which provides movie and series data. Posters and other images are loaded from TMDB's servers, so your IP address and browser details are visible to TMDB when you view these pages.
                        </li>
                        <li>
                            <strong>YouTube (Google)</strong>, which provides images for pages with videos, so your IP address and browser details are visible to YouTube when you view these pages; YouTube only uses cookies if you choose to load a trailer (Section 7).
                        </li>
                    </ul>
            </div>

            {/* 4 */}
            <div className="flex flex-col gap-4">
                <h2 className="text-base font-bold">4. Transfers Outside the EU/EEA</h2>
                <p>
                    Some of our providers (and Google, GitHub, TMDB and YouTube) are based in, or process data in, countries outside the EU/EEA. Where this happens, the transfer is based on an adequacy decision (for example the EU-US Data Privacy Framework for certified companies) or on the European Commission's Standard Contractual Clauses.
                </p>
            </div>

            {/* 5 */}
            <div className="flex flex-col gap-4">
                <h2 className="text-base font-bold">5. Data Retention</h2>
                <p>
                    We keep your personal data only for as long as necessary for the purposes described in this Privacy Policy:
                </p>
                <ul className="list-disc pl-6 flex flex-col gap-2">
                    <li>
                        <strong>Account, profile, and activity data:</strong> Retained until you delete your account. When you delete your account, your personal data is immediately removed from our live database and purged from automated backups within 30 days.
                    </li>
                    <li>
                        <strong>Security and server logs:</strong> Technical request and anti-bot logs are retained temporarily by our infrastructure providers for up to 30 days, unless longer retention is required to investigate a security incident or legal claim.
                    </li>
                    <li>
                        <strong>Support and moderation correspondence:</strong> Emails and moderation records are kept only as long as needed to resolve your request or comply with statutory obligations.
                    </li>
                </ul>
            </div>

            {/* 6 */}
            <div className="flex flex-col gap-4">
                <h2 className="text-base font-bold">6. Your Controls &amp; GDPR Rights</h2>
                <p>
                    6.1 <strong>In-app privacy controls:</strong> In your account settings, you can export your profile data, edit your public details, or permanently delete your account and all associated data at any time. Under the “Preferences” tab, the option to be featured on the homepage is disabled by default.
                </p>
                <p>
                    6.2 <strong>Your statutory rights:</strong> Under the GDPR, you have the right to request access to your personal data, rectification of inaccurate data, erasure, restriction of processing, data portability, and the right to object to processing based on legitimate interests. To exercise any of these rights, contact us using the details in Section 8.
                </p>
                <p>
                    6.3 <strong>Right to lodge a complaint:</strong> If you believe we are not handling your personal data properly, you can lodge a complaint with the Dutch supervisory authority, the{" "}
                    <a 
                        href="https://autoriteitpersoonsgegevens.nl" 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="underline"
                    >
                        Autoriteit Persoonsgegevens
                    </a>, or with the supervisory authority in your EU country. We would appreciate the chance to resolve your concern first.
                </p>
            </div>

            {/* 7 */}
            <div className="flex flex-col gap-4">
                <h2 className="text-base font-bold">7. Cookies &amp; Third-Party Embeds</h2>
                <p>
                    Starduzt uses strictly necessary cookies (such as session tokens) solely to keep you logged in and secure your account. We do not use advertising or cross-site tracking cookies.
                </p>
                <p>
                    Pages on the Properties may include third-party embedded content (such as YouTube videos). The content does not set cookies until you interact with it; upon interaction embedded players from third-party platforms may set their own cookies or collect usage data according to their respective privacy policies.
                </p>
            </div>

            {/* 8 */}
            <div className="flex flex-col gap-4">
                <h2 className="text-base font-bold">8. Data Security</h2>
                <p>
                    We have adopted commercially reasonable technical, administrative, and physical security measures designed to protect your personal information from loss, misuse, unauthorized access, and alteration.
                </p>
            </div>

            {/* 9 */}
            <div className="flex flex-col gap-4">
                <h2 className="text-base font-bold">9. Contact</h2>
                <p>
                    For questions about this Privacy Policy, to exercise your GDPR rights, or for any other privacy-related communication, contact us at{" "}
                    <a href="mailto:poketho33extra@gmail.com" className="underline">
                        poketho33extra@gmail.com
                    </a>. You can communicate with us in English, Dutch, or French.
                </p>
            </div>
        </main>
    );
}