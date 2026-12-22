import "server-only";

import Link from "next/link";
import { Metadata } from "next";


export const metadata: Metadata = {
  title: "Terms of Use",
  description: "These are the Terms of Use of Starduzt.",
};

export default function Page(){

    return (
        <div className="pt-35 pb-20 px-8 sm:px-12 md:px-20 flex flex-col gap-8 max-w-250 text-sm">
            <h1 className="font-notable text-lg md:text-2xl">Terms of Use</h1>
            <p className="text-gray-300 text-sm">Last updated: 11 December 2026</p>

            {/* Intro */}
            <div className="flex flex-col gap-4">
                <p>PLEASE READ THESE TERMS OF USE (“Terms of Use”) CAREFULLY BEFORE USING THE WEBSITE OR ANY OF THE OTHER PROPERTIES (AS DEFINED BELOW), AS THEY AFFECT YOUR LEGAL RIGHTS AND OBLIGATIONS.</p>

                <p>Thomas Eleveld, acting under the name Starduzt (“Starduzt”, “we”, “our” or “us”), owns or controls, and provides access to, the Starduzt website at www.starduzt.dev and related properties (the “Website”), and all services, software, data and materials accessed via the Website (the “Services”). The Website and the Services are together referred to as the “Properties”.</p>

                <p>These Terms of Use govern your use of the Properties. They do not apply to third-party websites or offline activities (unless specifically stated). By creating an account or by otherwise using the Properties, you agree to these Terms of Use. Our{" "}
                    <Link href="/legal/privacy" className="underline hover:text-white">
                        Privacy Policy
                    </Link>{" "}
                    explains how we process personal data. It is an information document and not part of these Terms of Use.
                </p>

                <p><strong>IF YOU DO NOT AGREE WITH THESE TERMS OF USE, DO NOT USE THE PROPERTIES.</strong></p>
            </div>

            {/* 1 */}
            <div className="flex flex-col gap-4">
                <h2 className="text-base font-bold">1. Eligibility, Provider &amp; Changes</h2>
                <p>
                    1.1 <strong>Eligibility:</strong> You must be at least 16 years old (or the minimum age of digital consent in your country, if higher) to create an account and use the Properties.
                </p>
                <p>
                    1.2 <strong>Provider:</strong> The Properties are provided by Thomas Eleveld, an individual based in the Netherlands, as a free, non-commercial open-source project. You can reach us as described in Section 10.
                </p>
                <p>
                    1.3 <strong>Changes to the Properties:</strong> We may change, suspend or discontinue (parts of) the Properties at any time. Where reasonably possible, we will announce significant changes or a discontinuation in advance, and give you the opportunity to export or delete your data.
                </p>
                <p>
                    1.4 <strong>Changes to these Terms of Use:</strong> We reserve the right to modify these Terms of Use at any time. When we do, we will update the "Last updated" date at the top of this page. For material changes, we will make reasonable efforts to notify users via a notice on the Website. If you do not agree with the changes, you can stop using the Properties and delete your account. If you keep using the Properties, the revised Terms of Use apply to you from that moment.
                </p>
            </div>

            {/* 2 */}
            <div className="flex flex-col gap-4">
                <h2 className="text-base font-bold">2. Intellectual Property &amp; Open-Source License</h2>
                <p>
                    2.1 <strong>Starduzt Brand &amp; Design:</strong> The Starduzt name, trade name, logos, visual identity, custom graphics and domain names may be protected by copyright, trademark, database and other laws. All rights are reserved by Starduzt, except where these Terms of Use or applicable law say otherwise.
                </p>
                <p>
                    2.2 <strong>Source Code:</strong> The source code of Starduzt is made available under the open-source license located at{" "}
                    <a
                        href="https://github.com/Poketho33/Starduzt/blob/main/LICENSE"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline"
                    >
                        github.com/Poketho33/Starduzt/blob/main/LICENSE
                    </a>. That license applies only to the source code. It does not grant rights to the Starduzt name, logos or branding, to Posted Content (Section 4), or to third-party data and materials (Section 8). Except as expressly granted under that license or in these Terms of Use, no rights in or to the Properties are granted to you.
                </p>
            </div>

            {/* 3 */}
            <div className="flex flex-col gap-4">
                <h2 className="text-base font-bold">3. User Accounts &amp; Security</h2>
                <p>
                    3.1 <strong>Account Responsibility:</strong> To access certain features (such as rating movies, posting reviews, or keeping a watchlist), you must create an account. Accounts can only be created through a single sign-on (SSO) provider supported by us, such as Google or GitHub. You confirm that the registration information provided through the SSO is accurate and that you control the email address linked to the account. 
                    If Google or GitHub suspends your (SSO) account or discontinues their service or their service is non-operational, you may lose access to your Starduzt account.
                    You must do everything within your control to keep your (SSO) account confidential and secure. You are responsible for all activity under your account.
                </p>
                <p>
                    3.2 <strong>Account Profile &amp; Additional Information:</strong> If you choose to provide additional information (such as a username, bio or favorite movies), you agree to provide only true, accurate, current and complete information.
                </p>
                <p>
                    3.3 <strong>Deleting, Suspension &amp; Termination:</strong> You may delete your account at any time. We may suspend or terminate your account, or restrict features, if you violate these Terms of Use, if the law requires it, or if your behavior harms the Properties or other users. We will give you the reasons in accordance with Section 6.3.
                </p>
            </div>

            {/* 4 */}
            <div className="flex flex-col gap-4">
                <h2 className="text-base font-bold">4. User-Generated Content (“Posted Content”)</h2>
                <p>
                    4.1 <strong>Ownership &amp; License to Starduzt:</strong> You retain ownership of the reviews, ratings, comments, lists and other content you submit to the Properties (“Posted Content”). By submitting Posted Content, you grant Starduzt a worldwide, non-exclusive, royalty-free license to host, store, display, reproduce, format and distribute your Posted Content, and to let service providers we use do so on our behalf, in connection with operating, securing and improving the Properties. This license ends when you delete your Posted Content or your account, except to the extent the content has been shared with others who have not deleted it, or is retained in backups for a limited time, or must be kept by law.
                </p>
                <p>
                    4.2 <strong>User Responsibility:</strong> You are responsible for your Posted Content and confirm that you have all necessary rights to post it without infringing copyright, privacy or other rights of third parties, and that it complies with the law and Section 5. To the extent permitted by law, you are responsible for damage we suffer, and you will compensate third-party claims made against us, because of your unlawful Posted Content.
                </p>
            </div>

            {/* 5 */}
            <div className="flex flex-col gap-4">
                <h2 className="text-base font-bold">5. Acceptable Use</h2>
                <p>You agree not to use the Properties to:</p>
                <ul className="list-disc pl-6 flex flex-col gap-2">
                    <li>
                        Post or share illegal content, or content that promotes, engages in or incites hate, violence, harassment, discrimination or intolerance based on race, age, gender, gender identity, ethnicity, religion, disability, sexual orientation or any other protected attribute.
                    </li>
                    <li>
                        Misrepresent your identity, deceive or mislead other users, or circumvent a suspension. This includes creating or operating multiple accounts for any of these purposes.
                    </li>
                    <li>
                        Upload, link to or distribute pirated movies, TV shows or any material that infringes copyrights or other intellectual property rights.
                    </li>
                    <li>
                        Use automated scripts, bots, scrapers or crawlers to extract data, ratings or content from the Properties without our prior written consent.
                    </li>
                    <li>
                        Manipulate data (such as ratings or follower counts), distribute spam, or interfere with the security, servers or normal operation of the Properties.
                    </li>
                </ul>
            </div>

            {/* 6 */}
            <div className="flex flex-col gap-4">
                <h2 className="text-base font-bold">6. Moderation, Reporting &amp; Complaints</h2>
                <p>
                    6.1 <strong>How we moderate:</strong> We have no general obligation to monitor Posted Content, but we may review, restrict (for example remove, disable or reduce visibility of) Posted Content or accounts if we believe they violate Section 5, these Terms of Use or the law. We act on our own initiative and on reports (Section 6.2). We may also consider behavior outside the Properties as part of our moderation process.
                </p>
                <p>
                    6.2 <strong>Reporting content in violation of Section 5:</strong> If you believe content on the Properties violates Section 5, email us at the address in Section 10 with: (a) a clear explanation of why you believe the content violates Section 5; (b) the exact URL(s) of the content; (c) your name and email address (not required in severe cases); and (d) a statement that you believe in good faith that the information in your report is accurate and complete. We will confirm receipt, review your report in a timely, diligent and objective manner, and tell you our decision and the available options to challenge it. For copyright reports, we may pass your report on to the user who posted the content so they can respond.
                </p>
                <p>
                    6.3 <strong>Reasons for our decisions:</strong> If we restrict your Posted Content or suspend or terminate your account, we will tell you why, unless the law prohibits it or it would obstruct an investigation, and how you can challenge the decision.
                </p>
                <p>
                    6.4 <strong>Misuse:</strong> We may suspend users who frequently submit unfounded reports or complaints.
                </p>
            </div>

            {/* 7 */}
            <div className="flex flex-col gap-4">
                <h2 className="text-base font-bold">7. Hosting of Content</h2>
                <p>
                    To the extent permitted by law, we are not liable for Posted Content as long as we do not have actual knowledge of illegal content or activity and, once we become aware of it, act expeditiously to remove or disable access to it.
                </p>
            </div>

            {/* 8 */}
            <div className="flex flex-col gap-4">
                <h2 className="text-base font-bold">8. Third-Party Content &amp; Data Attribution</h2>
                <p>
                    8.1 <strong>Movie and Series Metadata:</strong> Posters, descriptions, availability and related media displayed on the Properties are provided by third-party data sources and remain the property of their respective rights holders. This product uses the TMDB API but is not endorsed or certified by TMDB. We do not guarantee the accuracy or completeness of third-party data.
                </p>
                <p>
                    8.2 <strong>Links to other websites:</strong> The Website may contain hyperlinks to other websites (“Other Sites”). Your use of Other Sites is subject to their own terms of use and privacy policies. We are not responsible for the content, information, services, products or advertisements of Other Sites, which you use at your own risk. Links are provided for convenience only and do not mean that we endorse the Other Sites or their content.
                </p>
            </div>

            {/* 9 */}
            <div className="flex flex-col gap-4">
                <h2 className="text-base font-bold">9. Disclaimers &amp; Limitation of Liability</h2>
                <p>
                    9.1 <strong>“As-Is” Service:</strong> The Properties are a free, open-source project and are provided on an “as-is” and “as-available” basis. To the maximum extent permitted by law, we give no warranties of any kind, express or implied, including about accuracy, availability, fitness for a particular purpose or non-infringement. We do not guarantee uninterrupted access, error-free operation, or that your data, ratings or lists will never be lost.
                </p>
                <p>
                    9.2 <strong>Exclusion of liability:</strong> To the maximum extent permitted by applicable law, Starduzt, Thomas Eleveld and the contributors to the open-source project are not liable for any damage, whether direct or indirect, including loss of data, profits, income, goodwill or reputation, arising from or connected with your use of (or inability to use) the Properties. This includes damage caused by downtime, bugs, security incidents beyond our reasonable control, Posted Content or the conduct of other users, third-party data, and Other Sites.
                </p>
                <p>
                    9.3 <strong>What is not limited:</strong> Nothing in these Terms of Use excludes or limits (a) liability for intent or deliberate recklessness, (b) liability for death or personal injury, (c) mandatory rights you have as a consumer, including under Dutch and EU consumer law, (d) your rights under data protection law, or (e) any other liability that cannot be excluded or limited under applicable Dutch or EU law.
                </p>
            </div>

            {/* 10 */}
            <div className="flex flex-col gap-4">
                <h2 className="text-base font-bold">10. Governing Law, Disputes, General &amp; Contact</h2>
                <p>
                    10.1 <strong>Governing Law:</strong> These Terms of Use are governed by the laws of the Netherlands. If you are a consumer residing in the European Union, you also retain the protection of the mandatory provisions of the law of your country of residence.
                </p>
                <p>
                    10.2 <strong>Disputes:</strong> We encourage you to contact us first so we can try to resolve the matter. Disputes will be brought before the competent court in the Netherlands. If you are a consumer, you may also bring proceedings before the courts of your country of residence, and nothing in these Terms of Use limits that right.
                </p>
                <p>
                    10.3 <strong>General:</strong> If a provision of these Terms of Use is invalid or unenforceable, the remaining provisions stay in effect and the provision will be replaced by a valid one that comes as close as possible to its purpose.
                </p>
                <p>
                    10.4 <strong>Contact:</strong> For questions about these Terms of Use, to report illegal content, to object to a decision, or for any other communication, contact us at{" "}
                    <a href="mailto:poketho33extra@gmail.com" className="underline">
                        poketho33extra@gmail.com
                    </a>. You can communicate with us in English, Dutch or French.
                </p>
            </div>

        </div>
    )
}