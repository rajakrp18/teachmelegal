-- TeachMeLegal — Initial Catalog, Blogs, Testimonials & Reviews Seed
-- Safe & idempotent (uses ON CONFLICT DO NOTHING).

insert into public.books (id, title, category, original_price, sale_price, numeric_price, badge, image, author, icon, edition, drive_url, pdf_url, date, active, sort_order, created_at, updated_at) values ($s$book-1$s$, $s$Prevention of Money Laundering Act, 2002$s$, $s$Exam Materials$s$, $s$₹299.00$s$, $s$₹99.00$s$, 99, $s$Sale!$s$, $s$/books/money-laundering-act-2002.png$s$, $s$Adv. Prashant Jha$s$, $s$📘$s$, $s$$s$, $s$$s$, $s$$s$, $s$Nov 2026$s$, true, 0, $s$2026-11-20T00:00:00.000Z$s$::timestamptz, $s$2026-11-20T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;
insert into public.books (id, title, category, original_price, sale_price, numeric_price, badge, image, author, icon, edition, drive_url, pdf_url, date, active, sort_order, created_at, updated_at) values ($s$book-2$s$, $s$Question Bank of Indian Legal and Constitutional History$s$, $s$Question Bank$s$, $s$₹199.00$s$, $s$₹49.00$s$, 49, $s$Sale!$s$, $s$/books/question-bank-constitutional-history.png$s$, $s$Adv. Prashant Jha$s$, $s$📘$s$, $s$$s$, $s$$s$, $s$$s$, $s$Nov 2026$s$, true, 1, $s$2026-11-19T00:00:00.000Z$s$::timestamptz, $s$2026-11-19T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;
insert into public.books (id, title, category, original_price, sale_price, numeric_price, badge, image, author, icon, edition, drive_url, pdf_url, date, active, sort_order, created_at, updated_at) values ($s$book-3$s$, $s$Question Bank of Environmental Law$s$, $s$Question Bank$s$, $s$₹199.00$s$, $s$₹49.00$s$, 49, $s$Sale!$s$, $s$/books/question-bank-environmental-law.png$s$, $s$Adv. Prashant Jha$s$, $s$📘$s$, $s$$s$, $s$$s$, $s$$s$, $s$Oct 2026$s$, true, 2, $s$2026-11-18T00:00:00.000Z$s$::timestamptz, $s$2026-11-18T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;
insert into public.books (id, title, category, original_price, sale_price, numeric_price, badge, image, author, icon, edition, drive_url, pdf_url, date, active, sort_order, created_at, updated_at) values ($s$book-4$s$, $s$Question Bank of Jurisprudence$s$, $s$Question Bank$s$, $s$₹149.00$s$, $s$₹49.00$s$, 49, $s$Sale!$s$, $s$/books/question-bank-jurisprudence.png$s$, $s$Adv. Prashant Jha$s$, $s$📘$s$, $s$$s$, $s$$s$, $s$$s$, $s$Oct 2026$s$, true, 3, $s$2026-11-17T00:00:00.000Z$s$::timestamptz, $s$2026-11-17T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;
insert into public.books (id, title, category, original_price, sale_price, numeric_price, badge, image, author, icon, edition, drive_url, pdf_url, date, active, sort_order, created_at, updated_at) values ($s$book-5$s$, $s$Revision Book of Jurisprudence$s$, $s$Revision Chart$s$, $s$₹350.00$s$, $s$₹45.00$s$, 45, $s$Sale!$s$, $s$/books/revision-jurisprudence.jpeg$s$, $s$Adv. Prashant Jha$s$, $s$📘$s$, $s$$s$, $s$$s$, $s$$s$, $s$Oct 2026$s$, true, 4, $s$2026-11-16T00:00:00.000Z$s$::timestamptz, $s$2026-11-16T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;
insert into public.books (id, title, category, original_price, sale_price, numeric_price, badge, image, author, icon, edition, drive_url, pdf_url, date, active, sort_order, created_at, updated_at) values ($s$book-6$s$, $s$Jurisprudence Notes$s$, $s$Subject wise Notes$s$, $s$₹600.00$s$, $s$₹99.00$s$, 99, $s$Sale!$s$, $s$/books/jurisprudence-notes.jpg$s$, $s$Adv. Prashant Jha$s$, $s$📘$s$, $s$$s$, $s$$s$, $s$$s$, $s$Sep 2026$s$, true, 5, $s$2026-11-15T00:00:00.000Z$s$::timestamptz, $s$2026-11-15T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;
insert into public.books (id, title, category, original_price, sale_price, numeric_price, badge, image, author, icon, edition, drive_url, pdf_url, date, active, sort_order, created_at, updated_at) values ($s$book-7$s$, $s$Banking Law Notes$s$, $s$Subject wise Notes$s$, $s$₹299.00$s$, $s$₹99.00$s$, 99, $s$Sale!$s$, $s$/books/banking-law-notes.jpg$s$, $s$Adv. Prashant Jha$s$, $s$📘$s$, $s$$s$, $s$$s$, $s$$s$, $s$Sep 2026$s$, true, 6, $s$2026-11-14T00:00:00.000Z$s$::timestamptz, $s$2026-11-14T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;
insert into public.books (id, title, category, original_price, sale_price, numeric_price, badge, image, author, icon, edition, drive_url, pdf_url, date, active, sort_order, created_at, updated_at) values ($s$book-8$s$, $s$Environmental Law in India$s$, $s$Exam Materials$s$, $s$₹299.00$s$, $s$₹99.00$s$, 99, $s$Sale!$s$, $s$/books/environmental-law-in-india.png$s$, $s$Adv. Prashant Jha$s$, $s$📘$s$, $s$$s$, $s$$s$, $s$$s$, $s$Sep 2026$s$, true, 7, $s$2026-11-13T00:00:00.000Z$s$::timestamptz, $s$2026-11-13T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;
insert into public.books (id, title, category, original_price, sale_price, numeric_price, badge, image, author, icon, edition, drive_url, pdf_url, date, active, sort_order, created_at, updated_at) values ($s$book-9$s$, $s$Revision Book of Environmental Law$s$, $s$Revision Chart$s$, $s$₹249.00$s$, $s$₹49.00$s$, 49, $s$Sale!$s$, $s$/books/revision-environmental-law.jpeg$s$, $s$Adv. Prashant Jha$s$, $s$📘$s$, $s$$s$, $s$$s$, $s$$s$, $s$Aug 2026$s$, true, 8, $s$2026-11-12T00:00:00.000Z$s$::timestamptz, $s$2026-11-12T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;
insert into public.books (id, title, category, original_price, sale_price, numeric_price, badge, image, author, icon, edition, drive_url, pdf_url, date, active, sort_order, created_at, updated_at) values ($s$book-10$s$, $s$Indian Legal & Constitutional History$s$, $s$Subject wise Notes$s$, $s$₹399.00$s$, $s$₹99.00$s$, 99, $s$Sale!$s$, $s$/books/indian-legal-constitutional-history.png$s$, $s$Adv. Prashant Jha$s$, $s$📘$s$, $s$$s$, $s$$s$, $s$$s$, $s$Aug 2026$s$, true, 9, $s$2026-11-11T00:00:00.000Z$s$::timestamptz, $s$2026-11-11T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;
insert into public.courses (id, title, category, image, price, numeric_price, rating, students, description, drive_url, pdf_url, date, active, sort_order, created_at, updated_at) values ($s$course-1$s$, $s$Criminal Law Fundamentals$s$, $s$Course$s$, $s$https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=800$s$, $s$₹499$s$, 499, $s$4.9$s$, $s$2.5k$s$, $s$Comprehensive guide to criminal jurisprudence, IPC sections, procedure, and courtroom application by Advocate Prashant Jha.$s$, $s$$s$, $s$$s$, $s$Nov 2026$s$, true, 0, $s$2026-11-20T00:00:00.000Z$s$::timestamptz, $s$2026-11-20T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;
insert into public.courses (id, title, category, image, price, numeric_price, rating, students, description, drive_url, pdf_url, date, active, sort_order, created_at, updated_at) values ($s$course-2$s$, $s$The Constitution Explained$s$, $s$Book$s$, $s$https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&q=80&w=800$s$, $s$₹249$s$, 249, $s$4.8$s$, $s$5k+$s$, $s$Simplified breakdown of Fundamental Rights, Directive Principles, and Landmark Supreme Court Judgments.$s$, $s$$s$, $s$$s$, $s$Nov 2026$s$, true, 1, $s$2026-11-19T00:00:00.000Z$s$::timestamptz, $s$2026-11-19T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;
insert into public.courses (id, title, category, image, price, numeric_price, rating, students, description, drive_url, pdf_url, date, active, sort_order, created_at, updated_at) values ($s$course-3$s$, $s$Corporate Law Masterclass$s$, $s$Course$s$, $s$https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=800$s$, $s$₹899$s$, 899, $s$5.0$s$, $s$1.2k$s$, $s$Master Company Law, NCLT proceedings, M&A basics, and Corporate Governance.$s$, $s$$s$, $s$$s$, $s$Oct 2026$s$, true, 2, $s$2026-11-18T00:00:00.000Z$s$::timestamptz, $s$2026-11-18T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;
insert into public.courses (id, title, category, image, price, numeric_price, rating, students, description, drive_url, pdf_url, date, active, sort_order, created_at, updated_at) values ($s$course-4$s$, $s$Legal Drafting 101$s$, $s$Course$s$, $s$https://images.unsplash.com/photo-1450101499163-c8848c66cb85?auto=format&fit=crop&q=80&w=800$s$, $s$₹599$s$, 599, $s$4.7$s$, $s$3.1k$s$, $s$Learn practical drafting of Petitions, Writs, Plaints, Written Statements, and Legal Notices.$s$, $s$$s$, $s$$s$, $s$Oct 2026$s$, true, 3, $s$2026-11-17T00:00:00.000Z$s$::timestamptz, $s$2026-11-17T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;
insert into public.courses (id, title, category, image, price, numeric_price, rating, students, description, drive_url, pdf_url, date, active, sort_order, created_at, updated_at) values ($s$course-5$s$, $s$Rights & Remedies$s$, $s$Book$s$, $s$https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&q=80&w=800$s$, $s$₹199$s$, 199, $s$4.9$s$, $s$8k+$s$, $s$A handbook on Writ Jurisdiction under Article 32 & Article 226 of the Indian Constitution.$s$, $s$$s$, $s$$s$, $s$Sep 2026$s$, true, 4, $s$2026-11-16T00:00:00.000Z$s$::timestamptz, $s$2026-11-16T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;
insert into public.courses (id, title, category, image, price, numeric_price, rating, students, description, drive_url, pdf_url, date, active, sort_order, created_at, updated_at) values ($s$course-6$s$, $s$Evidence Act Simplified$s$, $s$Course$s$, $s$https://images.unsplash.com/photo-1423592707957-3b212afa6733?auto=format&fit=crop&q=80&w=800$s$, $s$₹699$s$, 699, $s$4.8$s$, $s$1.8k$s$, $s$In-depth coverage of Indian Evidence Act, admissibility, confessions, and examination of witnesses.$s$, $s$$s$, $s$$s$, $s$Sep 2026$s$, true, 5, $s$2026-11-15T00:00:00.000Z$s$::timestamptz, $s$2026-11-15T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;
insert into public.testimonials (id, name, initials, gradient, role, content, rating, course, source, created_at, updated_at) values ($s$test-1$s$, $s$Priyanka Kashyap$s$, $s$PK$s$, $s$linear-gradient(135deg, #0f233c 0%, #1c3d66 100%)$s$, $s$LL.B Scholar • Delhi University$s$, $s$What an Explanation!! Exceptionally good. Thank you so much sir. Tomorrow is my exam and just like many others I was overwhelmed, but your structured notes made every concept clear.$s$, 5, $s$Constitutional Law$s$, $s$YouTube Video$s$, $s$2026-10-20T00:00:00.000Z$s$::timestamptz, $s$2026-10-20T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;
insert into public.testimonials (id, name, initials, gradient, role, content, rating, course, source, created_at, updated_at) values ($s$test-2$s$, $s$Shruti Sharma$s$, $s$SS$s$, $s$linear-gradient(135deg, #6e4f11 0%, #9b731d 100%)$s$, $s$Judicial Services Aspirant$s$, $s$Thank you so much Prashant Sir. Jiski kitaab dekhne ka mann tak nahi karta usko aapne mere liye ekdam asaan kar diya. The statutory charts are pure gold for judiciary preparation.$s$, 5, $s$Banking & Financial Law$s$, $s$YouTube Video$s$, $s$2026-10-19T00:00:00.000Z$s$::timestamptz, $s$2026-10-19T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;
insert into public.testimonials (id, name, initials, gradient, role, content, rating, course, source, created_at, updated_at) values ($s$test-3$s$, $s$Anand Kashyap$s$, $s$AK$s$, $s$linear-gradient(135deg, #16372c 0%, #245746 100%)$s$, $s$Law Student • 4th Year$s$, $s$Sir I am a law student. I am really thankful to you sir for making complex legal history and IPC concepts so intuitive. It has been invaluable for me and my batchmates.$s$, 5, $s$Legal History & Jurisprudence$s$, $s$YouTube Video$s$, $s$2026-10-18T00:00:00.000Z$s$::timestamptz, $s$2026-10-18T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;
insert into public.testimonials (id, name, initials, gradient, role, content, rating, course, source, created_at, updated_at) values ($s$test-4$s$, $s$Vikramaditya Singh$s$, $s$VS$s$, $s$linear-gradient(135deg, #4b1822 0%, #742837 100%)$s$, $s$Judiciary Aspirant • UP PCS-J$s$, $s$Advocate Prashant Jha sir explains case laws with real courtroom litigation examples. The best, most authoritative legal learning platform for competitive exam prep!$s$, 5, $s$Indian Evidence Act$s$, $s$Verified Learner$s$, $s$2026-10-17T00:00:00.000Z$s$::timestamptz, $s$2026-10-17T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;
insert into public.testimonials (id, name, initials, gradient, role, content, rating, course, source, created_at, updated_at) values ($s$test-5$s$, $s$Neha Verma$s$, $s$NV$s$, $s$linear-gradient(135deg, #1b2838 0%, #2e435d 100%)$s$, $s$CLAT PG Rankholder$s$, $s$The subject-wise notes and revision charts are extremely helpful! Made my last-minute exam revision incredibly rapid and structured.$s$, 5, $s$Criminal Major Acts$s$, $s$Verified Learner$s$, $s$2026-10-16T00:00:00.000Z$s$::timestamptz, $s$2026-10-16T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;
insert into public.testimonials (id, name, initials, gradient, role, content, rating, course, source, created_at, updated_at) values ($s$test-6$s$, $s$Rohan Kapoor$s$, $s$RK$s$, $s$linear-gradient(135deg, #2b2740 0%, #433c63 100%)$s$, $s$Junior Advocate • High Court$s$, $s$Practical insights on drafting, bail jurisprudence, and writ petitions that university classes never cover. Essential training for every entering advocate!$s$, 5, $s$Courtroom Practice & Drafting$s$, $s$Blog Comment$s$, $s$2026-10-15T00:00:00.000Z$s$::timestamptz, $s$2026-10-15T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;
insert into public.book_reviews (id, book_id, user_name, rating, comment, created_at) values ($s$rev-1$s$, $s$book-1$s$, $s$Aarav Patel$s$, 5, $s$This PMLA guide really helped me clear my concepts. Highly recommended for Judiciary & Bank PO law exams.$s$, $s$2026-09-18T10:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;
insert into public.book_reviews (id, book_id, user_name, rating, comment, created_at) values ($s$rev-2$s$, $s$book-1$s$, $s$Neha Sharma$s$, 5, $s$Crisp statutory tables and case citations. Saved days of revision time.$s$, $s$2026-09-21T14:30:00.000Z$s$::timestamptz) on conflict (id) do nothing;

insert into public.blogs (id, slug, category, category_color, title, author, date, read_time, comments_count, views, published, tags, excerpt, content, created_at, updated_at) values ($s$post-1$s$, $s$state-bank-of-india-act-1955$s$, $s$Banking Law$s$, $s$#3b82f6$s$, $s$State Bank of India Act, 1955$s$, $s$Prashant Jha$s$, $s$November 1, 2025$s$, $s$8 min read$s$, 0, 0, true, $s$["banking","banking law in India","bankinglaw"]$s$::jsonb, $s$Objective of the Act to establish the State Bank of India (SBI) as a public sector banking institution by taking over the business of the Imperial Bank of India...$s$, $s$

<h3>STATE BANK OF INDIA ACT, 1955</h3>
<h3>INTRODUCTION</h3>
<p>Objective of the Act</p>
<p>To establish the State Bank of India (SBI) as a public sector banking institution by taking over the business of the Imperial Bank of India,<br/>
in order to extend banking facilities to rural and semi-urban areas and serve as an agent of the Reserve Bank of India (RBI) for government business.</p>
<p>Imperial Bank to SBI”</p>
<div class="table-responsive"><table class="blog-table"><thead><tr><th>Year</th><th>Event</th></tr></thead>
<tbody>

<tr>
<td>1806</td>
<td>Bank of Calcutta established</td>
</tr>
<tr>
<td>1921</td>
<td>Imperial Bank of India formed (merger of 3 Presidency Banks)</td>
</tr>
<tr>
<td>1935</td>
<td>RBI established</td>
</tr>
<tr>
<td>1947</td>
<td>India gained Independence</td>
</tr>
<tr>
<td>1951</td>
<td>Rural Credit Survey Committee recommended nationalization</td>
</tr>
<tr>
<td>1955</td>
<td>State Bank of India Act passed</td>
</tr>
<tr>
<td>1 July 1955</td>
<td>SBI formally started functioning</td>
</tr>
</tbody>
</table></div>

<h3>HISTORICAL BACKGROUND</h3>
<div class="table-responsive"><table class="blog-table"><thead><tr><th>Period</th><th>Development</th><th>Explanation</th></tr></thead>
<tbody>

<tr>
<td>Pre–1921</td>
<td>Presidency Banks</td>
<td>Three major banks: Bank of Bengal (1806), Bank of Bombay (1840), and Bank of Madras (1843).</td>
</tr>
<tr>
<td>1921</td>
<td>Formation of Imperial Bank of India</td>
<td>These three banks were merged under the Imperial Bank of India Act, 1920.Imperial Bank functioned as a commercial and quasi-central bank.</td>
</tr>
<tr>
<td>Post–Independence (1947–1955)</td>
<td>National Need</td>
<td>The Imperial Bank largely served urban and elite customers, neglecting rural credit and agricultural finance.</td>
</tr>
<tr>
<td>1955</td>
<td>Nationalization &amp; Establishment of SBI</td>
<td>Government nationalized the Imperial Bank under the State Bank of India Act, 1955, creating the State Bank of India on 1 July 1955.</td>
</tr>
</tbody>
</table></div>

<p>PREAMBLE (Essence)</p>
<p>“An Act to constitute the State Bank of India and to transfer to it the undertaking of the Imperial Bank of India, and to provide for other matters connected therewith or incidental thereto.”</p>
<p>Keywords:</p>
<ul>
<li>Constitution of SBI</li>
<li>Transfer of undertaking</li>
<li>Government ownership</li>
<li>Public purpose banking</li>
</ul>
<h3>AIMS AND OBJECTIVES</h3>
<div class="table-responsive"><table class="blog-table"><thead><tr><th>Objective</th><th>Explanation</th></tr></thead>
<tbody>

<tr>
<td>1. Nationalization of Imperial Bank</td>
<td>To bring banking under government control and align it with national interests.</td>
</tr>
<tr>
<td>2. Rural Expansion</td>
<td>To extend credit facilities to rural and semi-urban areas neglected by private banks.</td>
</tr>
<tr>
<td>3. Financial Inclusion</td>
<td>To make banking accessible to farmers, small businesses, and weaker sections.</td>
</tr>
<tr>
<td>4. Public Welfare Banking</td>
<td>To operate not just for profit, but for the economic development of the country.</td>
</tr>
<tr>
<td>5. Agency Role for RBI</td>
<td>To assist RBI in government business — managing accounts, issuing currency, handling public debt.</td>
</tr>
</tbody>
</table></div>

<h3>STRUCTURE OF THE ACT</h3>
<div class="table-responsive"><table class="blog-table"><thead><tr><th>Chapter</th><th>Subject</th><th>Key Focus Area</th></tr></thead>
<tbody>

<tr>
<td>I</td>
<td>Preliminary</td>
<td>Short title, definitions, commencement.</td>
</tr>
<tr>
<td>II</td>
<td>Incorporation &amp; Capital</td>
<td>Establishment, capital structure, legal personality.</td>
</tr>
<tr>
<td>III</td>
<td>Transfer of Undertaking</td>
<td>Transfer of assets, liabilities, and employees from Imperial Bank.</td>
</tr>
<tr>
<td>IV</td>
<td>Shares and Shareholders</td>
<td>Rights, voting, and government shareholding.</td>
</tr>
<tr>
<td>V</td>
<td>Management and Governance</td>
<td>Central Board, Chairman, MDs, and Local Boards.</td>
</tr>
<tr>
<td>VI</td>
<td>Business of the State Bank</td>
<td>Banking powers, limitations, and RBI agency role.</td>
</tr>
<tr>
<td>VII</td>
<td>Accounts, Audit, and Funds</td>
<td>Financial discipline, reserves, and reporting.</td>
</tr>
<tr>
<td>VIII</td>
<td>Miscellaneous</td>
<td>Administrative, legal, and transitional provisions.</td>
</tr>
</tbody>
</table></div>

<h3>LEGAL NATURE OF SBI</h3>
<div class="table-responsive"><table class="blog-table"><thead><tr><th>Feature</th><th>Meaning</th></tr></thead>
<tbody>

<tr>
<td>Body Corporate</td>
<td>SBI is a legal entity — can sue or be sued.</td>
</tr>
<tr>
<td>Government-Owned</td>
<td>Central Government must hold at least 51% of its share capital.</td>
</tr>
<tr>
<td>Statutory Bank</td>
<td>Created by a Parliamentary Act, not by company registration.</td>
</tr>
<tr>
<td>Public Purpose Institution</td>
<td>Works for national economic growth, not merely private profit.</td>
</tr>
</tbody>
</table></div>
<p>Imperial Bank vs. State Bank of India”</p>
<div class="table-responsive"><table class="blog-table"><thead><tr><th>Basis</th><th>Imperial Bank of India</th><th>State Bank of India</th></tr></thead>
<tbody>

<tr>
<td>Ownership</td>
<td>Private shareholders</td>
<td>Government-controlled (public sector)</td>
</tr>
<tr>
<td>Purpose</td>
<td>Profit-making</td>
<td>Public service and development</td>
</tr>
<tr>
<td>Rural Banking</td>
<td>Negligible</td>
<td>Primary focus area</td>
</tr>
<tr>
<td>Control</td>
<td>Managed by private Board</td>
<td>Managed by Central Board under Government</td>
</tr>
<tr>
<td>Year of Establishment</td>
<td>1921</td>
<td>1955</td>
</tr>
<tr>
<td>Legal Authority</td>
<td>Imperial Bank of India Act, 1920</td>
<td>State Bank of India Act, 1955</td>
</tr>
</tbody>
</table></div>

<p>Enactment:</p>
<ul>
<li>Name: State Bank of India Act, 1955</li>
<li>Act No.: 23 of 1955</li>
<li>Date of Enactment: 8 May 1955</li>
<li>Came into Force: 1 July 1955</li>
<li>Objective: To constitute the State Bank of India, to transfer to it the undertaking of the Imperial Bank of India, and to provide for matters connected therewith.</li>
</ul>

<h3>CHAPTER I – PRELIMINARY</h3>
<p>Section 1 – Short Title and Commencement</p>
<ol>
<li>Short Title:<br/>
The Act is called the State Bank of India Act, 1955.<br/>
→ This gives the official name of the legislation.</li>
<li>Commencement:
<ul>
<li>It came into force on 1st July, 1955,</li>
<li>by a notification of the Central Government in the Official Gazette.</li>
</ul>
</li>
</ol>
<p>Section 2 – Definitions</p>
<p>This section defines key terms used in the Act. Let’s simplify some of the most important ones:</p>
<div class="table-responsive"><table class="blog-table"><thead><tr><th>Term</th><th>Meaning (Simplified)</th></tr></thead>
<tbody>

<tr>
<td>Appointed Day</td>
<td>The day the Act came into force → 1st July, 1955.</td>
</tr>
<tr>
<td>Central Board</td>
<td>The main governing body of SBI, also called Central Board of Directors. It controls and directs all affairs of the bank.</td>
</tr>
<tr>
<td>Chairman</td>
<td>Head of the Central Board. The top executive authority of SBI.</td>
</tr>
<tr>
<td>Imperial Bank</td>
<td>The old bank formed in 1921, whose business was transferred to SBI.</td>
</tr>
<tr>
<td>Local Board</td>
<td>Smaller boards constituted under Section 21 for different regions (e.g., Mumbai, Kolkata, Chennai).</td>
</tr>
<tr>
<td>Reserve Bank</td>
<td>Reserve Bank of India (RBI) established under RBI Act, 1934.</td>
</tr>
<tr>
<td>State Bank</td>
<td>Means the State Bank of India constituted under this Act.</td>
</tr>
<tr>
<td>Workman</td>
<td>Has the same meaning as in the Industrial Disputes Act, 1947 — includes non-managerial employees engaged in manual or clerical work.</td>
</tr>
</tbody>
</table></div>
<p><span class="legal-badge-icon lightbulb"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v1M12 21v1M4.22 4.22l.71.71M18.36 18.36l.71.71M1 12h1M21 12h1M4.22 19.78l.71-.71M18.36 5.64l.71-.71"/></svg></span> Purpose of Definitions:<br/>
These terms create clarity and consistency in interpretation throughout the Act.</p>

<p>CHAPTER II – INCORPORATION &amp; SHARE CAPITAL (Sections 3–5)</p>
<p>Objective of Chapter II</p>
<p>To provide the legal foundation for the establishment of the State Bank of India (SBI) and to define its capital structure, ownership, and basic corporate character.</p>
<div class="table-responsive"><table class="blog-table"><thead><tr><th>Section No.</th><th>Section Title</th><th>Core Provision / Meaning</th></tr></thead>
<tbody>

<tr>
<td>3</td>
<td>Establishment of the State Bank of India</td>
<td>• Constitutes the State Bank of India as a body corporate.<br/>
• SBI has perpetual succession and a common seal.<br/>
• It can sue and be sued in its own name.<br/>
• Central Office to be at Mumbai (Bombay).</td>
</tr>
<tr>
<td>4</td>
<td>Authorised Capital of the State Bank</td>
<td>• Total authorised capital of SBI shall be ₹5,000 crore, divided into 500 crore shares of ₹10 each.<br/>
• Capital may be increased or reduced by the Central Government, in consultation with RBI, through notification.<br/>
• Shares may be issued in physical or dematerialized form.</td>
</tr>
<tr>
<td>5</td>
<td>Issued Capital and Government Holding</td>
<td>• The Central Government must always hold not less than 51% of the issued capital of SBI.<br/>
• The remaining shares may be held by the public, financial institutions, or others.<br/>
• Shares are freely transferable, subject to rules.</td>
</tr>
</tbody>
</table></div>
<p>CHAPTER III – TRANSFER OF UNDERTAKING (Sections 6–9)</p>
<p>Objective of Chapter III</p>
<p>To legally transfer the business, assets, liabilities, and employees of the Imperial Bank of India (1921–1955) to the newly established State Bank of India, ensuring continuity, employee protection, and public ownership.</p>
<div class="table-responsive"><table class="blog-table"><thead><tr><th>Section No.</th><th>Section Title</th><th>Core Provision / Meaning</th></tr></thead>
<tbody>

<tr>
<td>6</td>
<td>Transfer of Assets and Liabilities</td>
<td>• On the appointed day (1 July 1955), all assets, liabilities, contracts, and undertakings of the Imperial Bank automatically transfer to SBI.<br/>
• No separate conveyance, deed, or assignment needed.<br/>
• All legal proceedings by or against the Imperial Bank continue against SBI.</td>
</tr>
<tr>
<td>7</td>
<td>Transfer of Service of Employees</td>
<td>• All employees of the Imperial Bank automatically become employees of SBI on the same terms and conditions.<br/>
• No break in service or loss of benefits (salary, pension, leave, etc.).<br/>
• Employees cannot claim compensation merely because of the transfer.</td>
</tr>
<tr>
<td>8</td>
<td>Provident and Pension Funds</td>
<td>• All provident funds, pension funds, gratuity funds, and other staff welfare funds maintained by the Imperial Bank are transferred to SBI.<br/>
• Funds continue to be managed for the same purpose and benefit of staff.</td>
</tr>
<tr>
<td>9</td>
<td>Compensation to Shareholders</td>
<td>• Shareholders of the Imperial Bank are compensated for the transfer of their shares and interests.<br/>
• Compensation is calculated as per First Schedule of the Act.<br/>
• Payment method decided by the Central Government.</td>
</tr>
</tbody>
</table></div>
<p>CHAPTER IV – SHARES AND SHAREHOLDERS (Sections 10–15)</p>
<p>Objective of Chapter IV</p>
<p>To define the ownership structure, rights, and obligations of shareholders of the State Bank of India (SBI).<br/>
This Chapter regulates transfer, voting, nomination, and recognition of shares, ensuring government control and investor protection.</p>

<div class="table-responsive"><table class="blog-table"><thead><tr><th>Sec. No.</th><th>Section Title</th><th>Core Provision / Meaning</th></tr></thead>
<tbody>

<tr>
<td>10</td>
<td>Transferability of Shares</td>
<td>• Shares of SBI are transferable, subject to rules framed by the Central Government and RBI.<br/>
• The transfer must be registered in the books of SBI.<br/>
• Transfer does not affect the Government’s minimum 51% shareholding.</td>
</tr>
<tr>
<td>10A</td>
<td>Nomination</td>
<td>• A shareholder can nominate any person to whom shares will vest after their death.<br/>
• Nominee becomes entitled to all rights upon shareholder’s death.<br/>
• Nomination can be cancelled or varied at any time.</td>
</tr>
<tr>
<td>11</td>
<td>Voting Rights of Shareholders</td>
<td>• Each shareholder has one vote per share held.<br/>
• However, no shareholder other than the Central Government can exercise voting rights exceeding 10% of total voting rights.<br/>
• Voting may be in person or by proxy.</td>
</tr>
<tr>
<td>12</td>
<td>Shares as Approved Securities</td>
<td>• Shares of SBI are deemed “approved securities”under the Indian Trusts Act, 1882 and the Insurance Act, 1938.<br/>
• This makes them eligible investments for trust funds, insurance companies, and other statutory bodies.</td>
</tr>
<tr>
<td>13</td>
<td>Register of Shareholders</td>
<td>• SBI must maintain a Register of Shareholders, containing names, addresses, and shareholdings.<br/>
• Inspection of the register is allowed as per regulations.</td>
</tr>
<tr>
<td>13A</td>
<td>Register of beneficial owner</td>
<td>The register of beneficial owners maintained by depository under section 11 of depositories act 1996 shall be deemed to be a register of shareholders for the purpose of this act</td>
</tr>
<tr>
<td>15</td>
<td>Trusts Not Recognized</td>
<td>• SBI will not recognize any trust (public or private) relating to its shares.<br/>
• Only the registered holder is recognized as the shareholder for all purposes.</td>
</tr>
</tbody>
</table></div>

<p>CHAPTER V – MANAGEMENT (Sections 16–31A)</p>
<p>Objective of Chapter V</p>
<p>To lay down the organizational structure, composition, powers, and working of the Central and Local Boards of the State Bank of India (SBI).<br/>
This chapter governs who manages the Bank, how they are appointed, their powers, tenure, and meeting procedures.</p>
<div class="table-responsive"><table class="blog-table"><thead><tr><th>Sec. No.</th><th>Section Title</th><th>Core Provision / Meaning</th></tr></thead>
<tbody>

<tr>
<td>16</td>
<td>Offices and Branches</td>
<td>• SBI shall have its Central Office at Mumbai (Bombay).<br/>
• It may establish local head offices, branches, and agencies in India or abroad.<br/>
• Opening or closing offices requires RBI approval.</td>
</tr>
<tr>
<td>17</td>
<td>Management of SBI</td>
<td>• The general superintendence and directionof the bank’s affairs vest in the Central Board of Directors.<br/>
• The Chairman is the Chief Executive Officer (CEO).</td>
</tr>
<tr>
<td>18</td>
<td>Directions by Central Government</td>
<td>• The Central Government, after consultation with RBI, may issue policy directions to SBI in the public interest.<br/>
• SBI is bound to comply.</td>
</tr>
<tr>
<td>19</td>
<td>Constitution of Central Board</td>
<td>• The Central Board consists of:<br/>
1. Chairman<br/>
2. Managing Directors (up to 4)<br/>
3. Official directors (nominated by Govt. and RBI)<br/>
4. Non-official directors (elected shareholders, employee representatives, etc.)<br/>
• Total strength and representation prescribed by law.</td>
</tr>
<tr>
<td>19A</td>
<td>Qualifications of Directors</td>
<td>• Directors must possess adequate banking, finance, or business experience.<br/>
• Persons of unsound mind, insolvent, or convicted of offence are disqualified.</td>
</tr>
<tr>
<td>19B</td>
<td>Additional Directors</td>
<td>• RBI may appoint one or more additional directors on the Central Board in the interest of banking policy or public interest.</td>
</tr>
<tr>
<td>20</td>
<td>Term of Office</td>
<td>• Term of office for directors, Chairman, and MDs fixed by Govt. (usually 3 years, extendable).<br/>
• They may resign, retire, or be removedearlier by Govt.</td>
</tr>
<tr>
<td>21</td>
<td>Local Boards</td>
<td>• SBI may establish Local Boards for specified areas.<br/>
• Members appointed by Central Board with Govt. approval.<br/>
• They advise on local banking needs.</td>
</tr>
<tr>
<td>21A</td>
<td>Powers of Local Boards</td>
<td>• Local Boards perform functions delegated by Central Board.<br/>
• Mostly advisory — on local lending, rural banking, etc.</td>
</tr>
<tr>
<td>21B</td>
<td>Committees of Local Boards</td>
<td>• Local Boards may form committees to handle specific functions.<br/>
• Subject to Central Board’s supervision.</td>
</tr>
<tr>
<td>21C</td>
<td>Advisory Committee for Associates</td>
<td>• SBI may constitute Advisory Committees to guide operations of associate banks or local matters.</td>
</tr>
<tr>
<td>22</td>
<td>Disqualifications of Directors</td>
<td>• Disqualified if:<br/>
1. Of unsound mind or insolvent<br/>
2. Convicted of moral turpitude<br/>
3. Holds conflicting office or interest<br/>
4. Misses meetings without valid reason</td>
</tr>
<tr>
<td>23</td>
<td>Vacation of Office</td>
<td>• Director vacates office if disqualified, resigns, or becomes ineligible.</td>
</tr>
<tr>
<td>24A</td>
<td>Supersession of Central Board</td>
<td>• Central Government may supersede the Central Board in public interest, after consultation with RBI.<br/>
• During supersession, Govt. appoints interim administrators.</td>
</tr>
<tr>
<td>25</td>
<td>Casual Vacancies</td>
<td>• Mid-term vacancies filled in same manner as original appointment.<br/>
• Replacement serves only remainder of predecessor’s term.</td>
</tr>
<tr>
<td>26</td>
<td>Remuneration of Directors</td>
<td>• Govt. fixes fees, allowances, and remuneration of directors, Chairman, and MDs (in consultation with RBI).</td>
</tr>
<tr>
<td>27</td>
<td>Powers and Remuneration of Chairman</td>
<td>• Chairman = Chief Executive Officer (CEO).<br/>
• Oversees day-to-day management.<br/>
• Salary and powers fixed by Govt. + RBI.</td>
</tr>
<tr>
<td>28</td>
<td>[Omitted]</td>
<td>Deleted by later amendment.</td>
</tr>
<tr>
<td>29</td>
<td>Powers and Remuneration of Managing Directors</td>
<td>• MDs assist Chairman in executing policies.<br/>
• Powers and pay fixed by Govt. + RBI.</td>
</tr>
<tr>
<td>30</td>
<td>Executive and Other Committees</td>
<td>• Central Board may form committees (Executive, Audit, etc.) for specific functions.</td>
</tr>
<tr>
<td>31</td>
<td>Meetings of Central Board</td>
<td>• Board meets regularly as per regulations.<br/>
• Decisions by majority; Chairman has casting vote.</td>
</tr>
<tr>
<td>31A</td>
<td>Meetings of Local Boards</td>
<td>• Local Boards meet periodically to discuss regional banking issues.<br/>
• Their reports go to the Central Board.</td>
</tr>
</tbody>
</table></div>
<p>Two-tier Management System</p>
<div class="table-responsive"><table class="blog-table"><thead><tr><th>Level</th><th>Body</th><th>Main Function</th></tr></thead>
<tbody>

<tr>
<td>Central Level</td>
<td>Central Board of Directors</td>
<td>Overall policy, supervision, and management.</td>
</tr>
<tr>
<td>Regional Level</td>
<td>Local Boards</td>
<td>Advisory and local implementation.</td>
</tr>
</tbody>
</table></div>
<p>Executive Hierarchy</p>
<p>Chairman → Managing Directors → Committees → Regional/Local Boards.</p>
<p>CHAPTER VI – BUSINESS OF THE STATE BANK (Sections 32–35)</p>
<p>Objective of Chapter VI</p>
<p>To define the functions, powers, and limitations of the State Bank of India in conducting its banking business, and to specify its role as the agent of the Reserve Bank of India (RBI).</p>
<p>This chapter ensures that SBI operates both as a commercial bank and as a public sector institution serving national financial objectives.</p>
<div class="table-responsive"><table class="blog-table"><thead><tr><th>Sec. No.</th><th>Section Title</th><th>Core Provision / Meaning</th></tr></thead>
<tbody>

<tr>
<td>32</td>
<td>State Bank to Act as Agent of the Reserve Bank</td>
<td>• SBI acts as the agent of RBI wherever RBI requires.<br/>
• Performs functions like:<br/>
→ Managing Government business(receipts, payments, public debt).<br/>
→ Conducting currency and remittance services.<br/>
• RBI may remunerate SBI for its services.</td>
</tr>
<tr>
<td>33</td>
<td>Other Business Which SBI May Transact</td>
<td>• SBI may engage in all ordinary banking business, such as:<br/>
→ Accepting deposits<br/>
→ Granting loans, advances, and overdrafts<br/>
→ Issuing letters of credit, drafts, cheques<br/>
→ Investing in securities<br/>
→ Managing provident funds, trusts, etc.</td>
</tr>
<tr>
<td>34</td>
<td>Prohibited Business</td>
<td>• SBI cannot engage in:<br/>
→ Trading or buying/selling goods for profit<br/>
→ Owning immovable property (except for business use)<br/>
→ Making unsecured loans to directors or related persons.<br/>
• These restrictions protect public funds and prevent conflicts of interest.</td>
</tr>
<tr>
<td>35</td>
<td>Power to Acquire Business of Other Banks</td>
<td>• SBI may acquire the business or assets of any other bank with RBI and Government approval.<br/>
• Rights and obligations of the acquired bank become those of SBI.</td>
</tr>
<tr>
<td>35A</td>
<td>Appointment of director by Sbi</td>
<td>If Sbi has an agreement with company to appoint directors, that appointment is valid, even if conflict with company law or other companies rules, such director:
<p>·       Serve at Sbi pleasure( Can be removed any time)</p>
<p>·       Are not personally liable for good faith, action</p>
<p>·       Are not subject to retirement or age/ Share limit</p></td>
</tr>
</tbody>
</table></div>
<p>CHAPTER VII – ACCOUNTS, AUDIT AND FUNDS (Sections 36–42)</p>
<p>Objective of Chapter VII</p>
<p>To ensure financial discipline, transparency, and accountability in the functioning of the State Bank of India.<br/>
It prescribes how SBI must maintain its accounts, manage reserves, distribute profits, and undergo statutory audits.</p>
<div class="table-responsive"><table class="blog-table"><thead><tr><th>Sec. No.</th><th>Section Title</th><th>Core Provision / Meaning</th></tr></thead>
<tbody>

<tr>
<td>36
<p>37</p></td>
<td>Funds and Reserves</td>
<td>• SBI shall create and maintain certain funds, such as:<br/>
→ Reserve Fund for contingencies.<br/>
→ Depreciation Fund for assets.<br/>
→ Bad Debt Reserve.<br/>
→ Integration and Development Fund (for rural and small sector development).</td>
</tr>
<tr>
<td>38</td>
<td>Disposal of Profits</td>
<td>• After paying expenses, losses, and taxes, SBI shall:<br/>
→ Transfer a portion of profits to Reserve Fund.<br/>
→ Pay dividend to shareholders (including Govt.).<br/>
→ Transfer balance to General Reserve or Development Funds.</td>
</tr>
<tr>
<td>39</td>
<td>Accounts and Balance Sheet</td>
<td>• SBI must prepare its annual accounts and balance sheet at the end of each accounting year (31st March).<br/>
• Must follow prescribed accounting standardsapproved by RBI and Government.</td>
</tr>
<tr>
<td>41</td>
<td>Audit</td>
<td>• Accounts of SBI shall be audited by auditorsappointed by the Central Government in consultation with the RBI.<br/>
• Auditor’s report submitted to Central Board and Government.</td>
</tr>
<tr>
<td>40</td>
<td>Returns</td>
<td>• SBI shall submit periodic returns and statements to RBI regarding its assets, liabilities, and operations.<br/>
• Enables RBI to assess SBI’s monetary position and compliance.</td>
</tr>
<tr>
<td>42</td>
<td>General Meeting and Discussion Balance Sheet</td>
<td>·       SBI hold general meeting of shareholders every year
<p>·       The audited balance sheet and profit reports are discussed in the meeting</p>
<p>·       Shareholder can ask questions and make suggestions</p></td>
</tr>
</tbody>
</table></div>
<p>CHAPTER VIII – MISCELLANEOUS PROVISIONS (Sections 43–57)</p>
<p>Objective of Chapter VIII</p>
<p>This chapter deals with administrative, legal, and transitional provisions of the Act.<br/>
It ensures discipline, secrecy, continuity, and regulatory control in the functioning of the State Bank of India after its establishment.</p>
<div class="table-responsive"><table class="blog-table"><thead><tr><th>Sec. No.</th><th>Section Title</th><th>Core Provision / Meaning</th></tr></thead>
<tbody>

<tr>
<td>43</td>
<td>Appointment of Officers and Employees</td>
<td>• SBI may appoint officers and staff as necessary for its functioning.<br/>
• Appointments made as per service regulationsframed by the Central Board with Government approval.</td>
</tr>
<tr>
<td>44</td>
<td>Obligation of Fidelity and Secrecy</td>
<td>• All SBI officers and employees must maintain confidentiality regarding customer accounts and bank affairs.<br/>
• Breach of secrecy is an offence under law.</td>
</tr>
<tr>
<td>45</td>
<td>Bar to Liquidation</td>
<td>• SBI cannot be voluntarily wound up or liquidatedunder company law.<br/>
• Only Parliament can decide to dissolve or restructure SBI.</td>
</tr>
<tr>
<td>46</td>
<td>Transfer of Employees from Subsidiary Banks</td>
<td>• Employees of former Imperial Bank or subsidiaries transferred to SBI shall continue under same service conditions, unless altered by consent.</td>
</tr>
<tr>
<td>47</td>
<td>Delegation of Powers</td>
<td>• Central Board may delegate powers to Chairman, MDs, or other officers for efficient management.</td>
</tr>
<tr>
<td>49</td>
<td>Power of Central Government to Make Rules</td>
<td>• The Central Government may make rules to carry out the purposes of the Act, in consultation with the RBI.</td>
</tr>
<tr>
<td>50</td>
<td>Power of Central Board to Make Regulations</td>
<td>• The Central Board may make regulationsconsistent with the Act and rules, covering:<br/>
→ Service conditions<br/>
→ Conduct of business<br/>
→ Meetings and procedures</td>
</tr>
<tr>
<td>51</td>
<td> Requirement of foreign law,</td>
<td>• if any foreign country law does not automatically transfer the imperial bank, asset to Sbi, then the imperial Bank must take necessary step under that country law to complete the transfer
<p>Purpose:-  to ensure that foreign asset and liabilities of imperial bank legally pass to Sbi.</p></td>
</tr>
<tr>
<td>57</td>
<td>Dissolution of Imperial Bank of India</td>
<td>• The Imperial Bank of India stands dissolved upon the establishment of SBI.<br/>
• All its assets, liabilities, and undertakings transferred to SBI.</td>
</tr>
<tr>
<td>55</td>
<td>No proceeding against imperial Bank after appointed day</td>
<td>After the appointment day, 1 July 1955
<p>No one can file case or claim against imperial Bank or its employee in India</p></td>
</tr>
<tr>
<td>56</td>
<td>Transitional and Savings Provisions</td>
<td>• Any contracts, rights, or obligations of the Imperial Bank continue with SBI.<br/>
• Legal continuity ensured.</td>
</tr>
</tbody>
</table></div>


    $s$, $s$2026-11-20T00:00:00.000Z$s$::timestamptz, $s$2026-11-20T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;

insert into public.blogs (id, slug, category, category_color, title, author, date, read_time, comments_count, views, published, tags, excerpt, content, created_at, updated_at) values ($s$post-2$s$, $s$right-of-set-off-in-banking$s$, $s$Banking Law$s$, $s$#3b82f6$s$, $s$Right of Set-Off in Banking$s$, $s$Prashant Jha$s$, $s$October 25, 2025$s$, $s$6 min read$s$, 0, 0, true, $s$["banking","banking law in India","bankinglaw"]$s$::jsonb, $s$Set-off allows a bank to adjust one debt against another when a customer maintains deposit accounts while having overdue loan liabilities.$s$, $s$<p><strong>RIGHT OF SET-OFF IN BANKING LAW </strong></p>
<h3>1. <strong>Meaning of Set-off</strong></h3>
<p>In simple terms,<br/>
Set-off means adjusting one debt against another.</p>
<p><span class="legal-badge-icon arrow"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg></span> When two parties owe money to each other, the amount due from one can be adjusted against the amount due to the other — instead of making two separate payments.</p>
<p><span class="legal-badge-icon book"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M6 6h10M6 10h10"/></svg></span> Banking Context:</p>
<p>In banking, the Right of Set-off allows a bank to use the money lying in a customer’s account to recover the dues the customer owes to the bank.</p>
<p>In short: If a customer owes money to the bank (for example, a loan), and at the same time the customer has money in any of his accounts with the bank,<br/>
the bank can adjust (set off) the customer’s deposit balance against his loan dues.</p>
<h3>2. <b>Simple Everyday Example</b></h3>
<p>Let’s say:</p>
<ul>
<li>Mr. A has ₹2 lakh in his Savings Account with XYZ Bank.</li>
<li>He also owes ₹1.5 lakh to the same bank for a Personal Loan that has become overdue.</li>
</ul>
<p><span class="legal-status-badge check"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></span> The bank can set off ₹1.5 lakh from Mr. A’s savings account and adjust it against the outstanding loan.<br/>
After adjustment, his savings account balance will reduce to ₹50,000.</p>
<h3>3. <b>Legal Foundation</b></h3>
<p>The Right of Set-off is based on the general principles of justice, equity, and good conscience, and it is recognized under:</p>
<ul>
<li>Contract law (Indian Contract Act, 1872) — mutual debts can be set off;</li>
<li>Banking custom — accepted as a banker’s implied right;</li>
<li>Judicial recognition — several court decisions have confirmed it as a legitimate banking practice.</li>
</ul>
<h3>4. <b>Nature of the Right</b></h3>
<div class="table-responsive"><table class="blog-table">
<tbody>

</tbody>
<thead><tr>
<th valign="top">Type</th>
<th valign="top">Description</th>
</tr></thead><tbody><tr>
<td valign="top">Legal Right</td>
<td valign="top">Derived from banking relationship and recognized by courts.</td>
</tr><tr>
<td valign="top">Implied Right</td>
<td valign="top">It doesn’t need to be written in the agreement; it’s implied by law and custom.</td>
</tr><tr>
<td valign="top">Self-help Remedy</td>
<td valign="top">The bank can act on it directly without going to court, if done in good faith.</td>
</tr></tbody></table></div>
<h3>5. <b>Conditions for Exercising Right of Set-off</b></h3>
<p>For a bank to use this right, certain legal and practical conditions must be met </p>
<p><span class="legal-status-badge check"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></span> (1) Mutual Debts</p>
<ul>
<li>Both the customer and the bank must owe each other money.</li>
<li>Example: Customer’s deposit = bank’s debt to customer; Loan = customer’s debt to bank.</li>
</ul>
<p><span class="legal-status-badge check"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></span> (2) Same Capacity</p>
<ul>
<li>The debts must be due in the same right and same capacity.<br/>
Example:
<ul>
<li>If money is in customer’s personal account → can’t be set off against company loan.</li>
<li>If account is held in trust, fiduciary, or joint name → bank cannot set it off against individual loan.</li>
</ul>
</li>
</ul>
<p><span class="legal-status-badge check"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></span> (3) Debts Must Be Due</p>
<ul>
<li>The loan or debt must be actually due and payable (i.e., not a future or contingent liability).</li>
<li>Example: Bank can’t set off before the loan due date unless the customer defaults.</li>
</ul>
<p><span class="legal-status-badge check"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></span> (4) No Agreement to the Contrary</p>
<ul>
<li>If the bank and customer have an agreement saying “no set-off,” then the bank cannot exercise it.</li>
</ul>
<p><span class="legal-status-badge check"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></span> (5) No Prejudice to Third Party Rights</p>
<ul>
<li>The right cannot be used to harm the interest of others (like joint account holders, guarantors, or trust beneficiaries).</li>
</ul>
<h3>6. <b>How It Works – Step-by-Step </b></h3>
<ol>
<li>Loan becomes due → customer fails to pay.</li>
<li>Bank checks whether the same customer has credit balance in any other account.</li>
<li>Bank verifies the conditions (same name, same right, debt due).</li>
<li>Bank gives intimation or records adjustment internally (debiting the deposit and crediting the loan).</li>
<li>Entry is made in books — the debt stands adjusted (partly or fully).</li>
<li>Bank informs the customer of the set-off.</li>
</ol>
<h3>7. <b>Examples of Set-off in Practice</b></h3>
<p>Example 1: Individual Case</p>
<p>Mr. X has:</p>
<ul>
<li>₹1,00,000 in his Current Account, and</li>
<li>An overdue loan of ₹80,000.</li>
</ul>
<p><span class="legal-status-badge check"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></span> Bank can use its Right of Set-off to recover ₹80,000 from the current account.</p>
<p>Example 2: Joint Account Case</p>
<p>Mr. A and Mr. B have a joint account with ₹1,00,000.<br/>
Mr. A alone owes ₹50,000 loan to the bank.</p>
<p><span class="legal-status-badge cross"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/></svg></span> Bank cannot set off from the joint account,<br/>
because the debt (loan) is in A’s name only, but the deposit is in joint names.</p>
<p>Example 3: Different Capacity</p>
<p>Mr. A is a trustee of an account (Trust Account) but also has a personal loan.</p>
<p><span class="legal-status-badge cross"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/></svg></span> Bank cannot set off money from the trust account to repay A’s personal loan,<br/>
because the capacities are different — trustee vs individual.</p>
<p>Example 4: Right of Set-off before Garnishee Order</p>
<p>If the bank receives a Garnishee Order from a court attaching a customer’s account,<br/>
but the bank has its own dues (loan/overdraft) already due,<br/>
the bank can first exercise its Right of Set-off, and only the remaining balance (if any) is subject to the court’s order.</p>
<p><span class="legal-status-badge check"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></span> The bank’s right of set-off has priority over a Garnishee Order.</p>
<h3>8. <b>Important Judicial Rulings</b></h3>
<blockquote class="judicial-quote"><ol>
<li>State Bank of India v. Collector of Customs (2000):<br/>
The bank’s right of set-off has priority over a Garnishee Order.</li>
<li>Syndicate Bank v. Vijay Kumar (1992):<br/>
A bank can exercise set-off only when both debts are certain, due, and in same capacity.</li>
<li>Punjab National Bank v. Arura Mal Durga Dass (1960):<br/>
The right of set-off arises from mutual obligations between the banker and the customer.</li>
</ol></blockquote>
<h3>9. <b>Types of Set-off</b></h3>
<div class="table-responsive"><table class="blog-table">
<tbody>

</tbody>
<thead><tr>
<th valign="top">Type</th>
<th valign="top">Description</th>
<th valign="top">Example</th>
</tr></thead><tbody><tr>
<td valign="top">Legal Set-off</td>
<td valign="top">Arises automatically by law when both debts are due and certain.</td>
<td valign="top">Savings balance adjusted against overdue loan.</td>
</tr><tr>
<td valign="top">Equitable Set-off</td>
<td valign="top">Based on fairness — even if debts are not due on same date.</td>
<td valign="top">Bank may adjust advance against customer’s claim for damages.</td>
</tr><tr>
<td valign="top">Contractual Set-off</td>
<td valign="top">Expressly agreed in the account or loan contract.</td>
<td valign="top">“Bank may adjust any amount lying to your credit…” clause.</td>
</tr></tbody></table></div>
<h3>10. <b>Difference Between Set-off and Lien</b></h3>
<div class="table-responsive"><table class="blog-table">
<tbody>

</tbody>
<thead><tr>
<th valign="top">Basis</th>
<th valign="top">Right of Set-off</th>
<th valign="top">Banker’s Lien</th>
</tr></thead><tbody><tr>
<td valign="top">Nature</td>
<td valign="top">Adjustment of mutual debts</td>
<td valign="top">Retention of goods or securities</td>
</tr><tr>
<td valign="top">What is held</td>
<td valign="top">Money (deposits)</td>
<td valign="top">Documents or securities</td>
</tr><tr>
<td valign="top">Ownership</td>
<td valign="top">Both debts belong mutually</td>
<td valign="top">Property of customer held by bank</td>
</tr><tr>
<td valign="top">When exercised</td>
<td valign="top">When both debts are due</td>
<td valign="top">When loan not repaid</td>
</tr><tr>
<td valign="top">Example</td>
<td valign="top">Adjusting saving balance against overdue loan</td>
<td valign="top">Holding title deeds until loan cleared</td>
</tr></tbody></table></div>
<h3>11. <b>Precautions for Banks</b></h3>
<p>Before exercising set-off, banks must:</p>
<ol>
<li>Confirm that the loan is due.</li>
<li>Ensure same name and same right in both accounts.</li>
<li>Check joint accounts – not allowed if debt is single name.</li>
<li>Give notice (preferably in writing) to avoid disputes.</li>
<li>Keep proper record entries in books.</li>
<li>Avoid set-off in trust or fiduciary accounts.</li>
</ol>
<h3>12. <b>Limitations of Set-off</b></h3>
<ul>
<li>Cannot be used for future or contingent debts.</li>
<li>Cannot be used when funds are held in trust or on behalf of someone else.</li>
<li>Cannot be used for fixed deposits pledged as security (until lien satisfied).</li>
<li>Cannot override court orders like attachment or insolvency proceedings once those take effect.</li>
</ul>
<h3>13. <b>Effect of Insolvency or Death</b></h3>
<ul>
<li>After Insolvency: The right of set-off can be exercised only for debts due before insolvency.</li>
<li>After Death: The bank may set off debts due before death against money in account, but must act carefully regarding legal heirs or executors.</li>
</ul>
<h3>14. <b>Why It’s Important for Banks</b></h3>
<p>The Right of Set-off protects the bank’s financial interest and reduces the risk of non-recovery.<br/>
Without this right, banks might lose money to customers who maintain deposits but don’t repay loans.</p>
<p><span class="legal-status-badge check"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></span> It’s one of the key self-help remedies for banks, meaning they don’t need court intervention.</p>

<p>Download Complete Notes on Banking Law: <a href="https://teachmelegal.com/product/3512/" rel="noopener noreferrer" target="_blank">Click here to Download </a></p>$s$, $s$2026-11-19T00:00:00.000Z$s$::timestamptz, $s$2026-11-19T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;

insert into public.blogs (id, slug, category, category_color, title, author, date, read_time, comments_count, views, published, tags, excerpt, content, created_at, updated_at) values ($s$post-3$s$, $s$garnishee-orders-in-banking$s$, $s$Banking Law$s$, $s$#3b82f6$s$, $s$Garnishee Orders in Banking$s$, $s$Prashant Jha$s$, $s$October 23, 2025$s$, $s$5 min read$s$, 0, 0, true, $s$["banking","banking law in India","garnishee order","cpc 1908"]$s$::jsonb, $s$A Garnishee Order is a court order directing a third party (like a bank) who holds funds belonging to a judgment debtor to pay those funds directly to the decree holder.$s$, $s$<h2>Garnishee Orders in Banking</h2>
<h3>1. What is a Garnishee Order?</h3>
<p>A Garnishee Order is an order of a court directing a third person (the Garnishee), who owes money to the Judgment Debtor, not to pay that money to the debtor, but instead to pay it to the Decree Holder through the court.</p>
<p><span class="legal-badge-icon arrow"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg></span> In simple terms:<br/>
If A has to pay B, but C owes money to A, the court can order C to pay B directly.</p>
<p>This way, the creditor gets paid without waiting for the debtor to act.</p>
<p><strong>Example</strong></p>
<p>Suppose:</p>
<ul>
<li>Ravi (Debtor) borrowed ₹2 lakh from Bank (Creditor).</li>
<li>Ravi doesn’t repay.</li>
<li>But Ravi has ₹2 lakh in his account with SBI Bank.</li>
</ul>
<p><span class="legal-badge-icon arrow"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg></span> The court can issue a Garnishee Order to SBI Bank, asking it to pay the amount directly to the creditor (the Bank in this case).</p>
<p>Here,</p>
<ul>
<li>Ravi = Judgment Debtor</li>
<li>Bank (who filed case) = Judgment Creditor</li>
<li>SBI (who holds Ravi’s money) = Garnishee</li>
</ul>
<p><b>Example</b></p>
<p>Suppose:</p>
<ul>
<li>Mr. A (Decree Holder) wins a case against Mr. B (Judgment Debtor) for ₹5 lakh.</li>
<li>Mr. B has ₹5 lakh in his account in XYZ Bank.</li>
</ul>
<p>Now, instead of chasing Mr. B directly, Mr. A applies to the court for a Garnishee Order.</p>
<p>The court issues an order to XYZ Bank (the Garnishee) directing it not to release the money to Mr. B, but to deposit it in court for payment to Mr. A.</p>
<p><span class="legal-status-badge check"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></span> Once XYZ Bank pays the money to the court, the bank’s liability to Mr. B is legally cleared for that amount.</p>
<h3>2. Parties Involved</h3>
<div class="table-responsive"><table class="blog-table">
<tbody>

</tbody>
<thead><tr>
<th valign="top">Party</th>
<th valign="top">Role</th>
</tr></thead><tbody><tr>
<td valign="top">Decree Holder</td>
<td valign="top">The person who has won the case and wants to recover money.</td>
</tr><tr>
<td valign="top">Judgment Debtor</td>
<td valign="top">The person who has lost the case and owes money.</td>
</tr><tr>
<td valign="top">Garnishee</td>
<td valign="top">A third person who holds money or property belonging to the judgment debtor (e.g., a bank or employer).</td>
</tr></tbody></table></div>
<h3>3. Purpose of a Garnishee Order</h3>
<p>The main purpose is to make the process of execution faster and more effective by allowing the decree-holder to directly reach the money of the judgment debtor lying with a third party (like a bank, employer, or customer).</p>
<p><span class="legal-status-badge check"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></span> It saves time, avoids fraudulent transfers by the debtor, and ensures the creditor gets paid without unnecessary delay.</p>
<h3>4. Meaning of the Term “Garnishee”</h3>
<p>The word “Garnishee” comes from the old French word “garnir”, meaning to warn or to furnish.</p>
<p>It reflects the idea of warning the third party not to pay the debtor because that money is legally claimed by the creditor.</p>
<h3>5. Legal Provision in India</h3>
<p>In India, Garnishee Orders are governed by Order 21 Rules 46 to 52 of the Code of Civil Procedure, 1908 (CPC).</p>
<p>These rules deal with the attachment of debts, including money held in bank accounts or due from third parties.</p>
<p>So, a Garnishee Order is part of the execution of a decree — it helps the decree-holder (creditor) recover the judgment amount.</p>
<h3>6. How a Garnishee Order Works</h3>
<p>Step 1: Decree Passed</p>
<p>The court gives a decree that the debtor must pay a certain amount to the creditor.</p>
<p>Step 2: Creditor Files Application</p>
<p>The creditor applies to the court, saying —<br/>
“The debtor has money with someone else (for example, his bank). Please let me recover my dues from there.”</p>
<p>Step 3: Court Issues Garnishee Notice</p>
<p>The court issues a notice to the garnishee (the third party), asking:</p>
<p>“Do you owe any money to the debtor? If yes, how much?”</p>
<p>Step 4: Garnishee’s Reply</p>
<ul>
<li>If the garnishee admits owing money — the court can order payment directly to the creditor.</li>
<li>If the garnishee denies — the court holds a short hearing to decide whether money is owed.</li>
</ul>
<p>Step 5: Court Passes Garnishee Order Absolute</p>
<p>If satisfied, the court passes a final order (called “Garnishee Order Absolute”), directing the garnishee to pay the money directly to the creditor.</p>
<h3>7. Legal Consequences of Disobedience</h3>
<p>If the Garnishee:</p>
<ul>
<li>Fails to pay money into court, and</li>
<li>Fails to appear or show cause,</li>
</ul>
<p>Then the court can treat the order as a decree against the Garnishee himself (Order 21, Rule 46B CPC).<br/>
That means the creditor can recover directly from the Garnishee as if he were the debtor.</p>
<h3>8. Appealability</h3>
<p>Any order passed in garnishee proceedings is appealable as a decree under Section 96 of CPC.</p>
<h3>9. Two Types of Garnishee Orders</h3>
<div class="table-responsive"><table class="blog-table">
<tbody>

</tbody>
<thead><tr>
<th valign="top">Type</th>
<th valign="top">Meaning</th>
</tr></thead><tbody><tr>
<td valign="top">Garnishee Order Nisi</td>
<td valign="top">Temporary order – gives the garnishee a chance to appear and explain whether they owe money.</td>
</tr><tr>
<td valign="top">Garnishee Order Absolute</td>
<td valign="top">Final order – directs the garnishee to pay the creditor if no valid objection is raised.</td>
</tr></tbody></table></div>
<p><span class="legal-badge-icon lightbulb"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v1M12 21v1M4.22 4.22l.71.71M18.36 18.36l.71.71M1 12h1M21 12h1M4.22 19.78l.71-.71M18.36 5.64l.71-.71"/></svg></span> Think of “nisi” as notice, and “absolute” as final order.</p>
<h3>10. Example from Daily Life</h3>
<p> Suppose an employee owes ₹1 lakh to a bank.<br/>
The employee’s salary is credited by the employer every month.</p>
<p><span class="legal-badge-icon arrow"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg></span> The court can issue a Garnishee Order to the employer, directing them to deduct ₹1 lakh from salary and pay it directly to the bank.</p>
<p>So, instead of waiting for the employee to pay, the court helps the creditor recover directly.</p>
<h3>11. Rights and Duties of the Garnishee</h3>
<ul>
<li>Must truthfully declare whether they owe money to the debtor.</li>
<li>Must not ignore the court notice — doing so may make them personally liable.</li>
<li>If they pay under a garnishee order, that payment acts as full discharge of their debt to the debtor.</li>
</ul>
<h3>12. Key Case Laws</h3>
<blockquote class="judicial-quote"><ol>
<li>State Bank of India v. National Institute of Information Technology (NIIT), (2000)<br/>
– The Delhi High Court held that a bank can be treated as a garnishee and made to pay money from a customer’s account under a valid court order.</li>
<li>Union of India v. Karam Chand Thapar &amp; Bros. (1978)<br/>
– The Supreme Court explained that a garnishee order is an attachment of debt due from a third party to the judgment debtor.</li>
</ol></blockquote>
<h3>13. Importance in Banking Law</h3>
<ul>
<li>Very common in loan recovery and money decree cases.</li>
<li>Banks often become garnishees, as they hold the debtor’s accounts.</li>
<li>Ensures that creditors actually receive money without the debtor evading payment.</li>
</ul>
<p>For example, in a loan recovery case, a bank can get a garnishee order on the debtor’s salary, deposits, or rent.</p>
<h3>14. Limitations / Exceptions</h3>
<ul>
<li>Cannot be issued on future debts (only existing debts).</li>
<li>Cannot attach salary before it becomes due.</li>
<li>Certain payments (like pension, gratuity, provident fund) are protected from attachment under Section 60 of CPC.</li>
<li>Court must ensure the garnishee is not unfairly burdened.</li>
</ul>
<p>Complete Notes on Banking Law: <a href="https://teachmelegal.com/product/3512/" rel="noopener noreferrer" target="_blank">Banking Law</a></p>$s$, $s$2026-11-18T00:00:00.000Z$s$::timestamptz, $s$2026-11-18T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;

insert into public.blogs (id, slug, category, category_color, title, author, date, read_time, comments_count, views, published, tags, excerpt, content, created_at, updated_at) values ($s$post-4$s$, $s$mareva-injunction$s$, $s$Banking Law$s$, $s$#3b82f6$s$, $s$MAREVA INJUNCTION$s$, $s$Prashant Jha$s$, $s$October 22, 2025$s$, $s$7 min read$s$, 0, 0, true, $s$["banking","banking law in India","mareva injunction","cpc 1908","commercial law"]$s$::jsonb, $s$A Mareva Injunction is a court order restraining a party from disposing of or removing assets out of the jurisdiction prior to judgment...$s$, $s$
<h2>MAREVA INJUNCTION</h2>

<div class="table-responsive">
  <table class="blog-table">
    <thead>
      <tr><th>Table of Contents</th></tr>
    </thead>
    <tbody>
      <tr>
        <td>
          <ol style="margin: 0; padding-left: 20px; line-height: 1.8;">
            <li>What is a Mareva Injunction? &amp; Real-Life Example</li>
            <li>Why It Was Needed</li>
            <li>Origin of the Term &amp; Lord Denning's Ruling</li>
            <li>Nature of the Mareva Injunction</li>
            <li>Conditions for Getting a Mareva Injunction</li>
            <li>Mareva Injunction vs Other Injunctions</li>
            <li>Historical Development in England</li>
            <li>Mareva Injunction in India (CPC Framework)</li>
            <li>Landmark Indian Court Cases</li>
            <li>Mareva Injunction vs Attachment Before Judgment</li>
            <li>Worldwide Mareva Injunction (WFO)</li>
            <li>Criticism and Judicial Caution</li>
            <li>Importance in Banking Law</li>
            <li>Conclusion &amp; Key Takeaways</li>
          </ol>
        </td>
      </tr>
    </tbody>
  </table>
</div>

<h3>1. What is a Mareva Injunction?</h3>
<p>A Mareva injunction is a court order that freezes someone’s money or property so that they cannot hide, dissipate, or sell it before the case concludes.</p>
<p><span class="legal-badge-icon arrow"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg></span> It is essentially the court directing: <em>“Do not touch, transfer, or diminish your money or property until we finish adjudicating this dispute.”</em></p>

<h4>Practical Example</h4>
<p>Suppose Mr. A takes a ₹5 crore commercial loan from a bank. Before repaying, he starts liquidating assets and transferring all his capital to overseas offshore accounts. The bank approaches the High Court and pleads:</p>
<blockquote class="judicial-quote">
  <p>“Please restrain the defendant from moving or siphoning off funds, otherwise our decree will become an empty paper recovery.”</p>
</blockquote>
<p><span class="legal-status-badge check"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></span> The court grants a Mareva injunction, freezing Mr. A’s bank accounts and properties. He cannot withdraw or transfer that money until the lawsuit concludes.</p>
<p><strong>Purpose:</strong> To ensure that if the plaintiff (e.g., bank, lender, commercial creditor) succeeds in the suit, the defendant still holds identifiable assets within reach to satisfy the judgment debt. It is globally referred to as a <strong>Freezing Order</strong>.</p>

<h3>2. Why It Was Needed</h3>
<p>Prior to this equitable doctrine, dishonest defendants routinely transferred money abroad, siphoned funds through shell entities, or alienated assets the moment a suit was instituted. When the court eventually passed a final decree years later, no assets remained to execute against.</p>
<p>To curb this fraudulent practice, English courts recognized and forged the Mareva injunction in 1975.</p>

<h3>3. Origin of the Term</h3>
<ul>
  <li>The doctrine originates from the landmark English Court of Appeal decision: <strong><em>Mareva Compania Naviera SA v. International Bulkcarriers SA [1975] 2 Lloyd's Rep 509</em></strong>.</li>
  <li>The dispute involved shipowners (Mareva Company) who had charter hire dues unpaid and reasonably feared that the foreign charterers would repatriate their funds out of England before judgment.</li>
  <li>The Court of Appeal, presided over by <strong>Lord Denning M.R.</strong>, granted an interlocutory injunction restraining the defendants from disposing of or removing their funds from English bank accounts.</li>
</ul>

<blockquote class="judicial-quote">
  <p>“The time has come when we should revise our practice… If it appears that the debt is due and owing, and there is a danger that the debtor may abscond or dispose of his assets so as to defeat any judgment, there is no reason why the court should not make such an order.”<br/>
  — <strong>Lord Denning M.R.</strong></p>
</blockquote>

<h3>4. Nature of the Mareva Injunction</h3>
<ul>
  <li><strong>Interlocutory / Interim Order:</strong> Granted during the pendency of the suit to protect subject-matter and recovery.</li>
  <li><strong>Order in Personam:</strong> It acts directly against the person of the defendant, restraining personal conduct rather than attaching an in rem charge over specific property.</li>
  <li><strong>Covers General Assets:</strong> Unlike ordinary injunctions limited to property in dispute, a Mareva injunction can restrain dealing with any assets, bank accounts, or shares owned by the defendant.</li>
  <li><strong>Extra-Territorial Jurisdiction:</strong> In appropriate cross-border matters, it can extend to assets situated outside national boundaries (Worldwide Freezing Orders).</li>
</ul>

<h3>5. Conditions for Getting a Mareva Injunction</h3>
<p>Because freezing a defendant's assets is an extraordinary remedy, the applicant (such as a lending bank or creditor) must satisfy stringent judicial tests:</p>
<ol>
  <li><strong>Strong Prima Facie Case:</strong> A bona fide cause of action with a high probability of success at trial.</li>
  <li><strong>Existence of Identifiable Assets:</strong> Objective proof that the defendant possesses assets within or outside the jurisdiction.</li>
  <li><strong>Real Risk of Dissipation:</strong> Demonstrable, credible danger that the debtor is likely to remove, hide, or transfer assets to frustrate execution.</li>
  <li><strong>Balance of Convenience:</strong> The hardship caused to the plaintiff by refusal outweighs the temporary restriction imposed on the defendant.</li>
  <li><strong>Full and Frank Disclosure:</strong> The applicant must approach the court with utmost good faith (uberrima fides), disclosing all material facts, including adverse ones.</li>
  <li><strong>Undertaking in Damages:</strong> The applicant must furnish an undertaking to compensate the defendant if the injunction is later found to have been unjustifiably obtained.</li>
</ol>

<h3>6. Mareva Injunction vs Other Injunctions</h3>
<div class="table-responsive">
  <table class="blog-table">
    <thead>
      <tr>
        <th>Basis</th>
        <th>Normal Injunction (Order 39 CPC)</th>
        <th>Mareva Injunction (Freezing Order)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Primary Purpose</strong></td>
        <td>To restrain a specific wrongful act (e.g., demolition, infringement, breach of covenant).</td>
        <td>To freeze and prevent dissipation, alienation, or siphoning of financial assets and funds.</td>
      </tr>
      <tr>
        <td><strong>Scope of Subject-Matter</strong></td>
        <td>Restricted strictly to the specific property or legal right directly in dispute in the suit.</td>
        <td>Extends broadly to any money, accounts, or properties owned by the defendant, even if not the suit subject.</td>
      </tr>
      <tr>
        <td><strong>Timing of Remedy</strong></td>
        <td>Sought during proceedings to preserve the immediate status quo of the property.</td>
        <td>Typically sought at the inception of the action or prior to judgment to secure future execution.</td>
      </tr>
      <tr>
        <td><strong>Direct Legal Effect</strong></td>
        <td>Restrains a specific action or disturbance of possession.</td>
        <td>Freezes liquidity, bank balances, securities, and asset disposal.</td>
      </tr>
    </tbody>
  </table>
</div>

<h3>7. Development in England</h3>
<div class="table-responsive">
  <table class="blog-table">
    <thead>
      <tr>
        <th>Period</th>
        <th>Milestone / Case Law</th>
        <th>Legal Significance</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Before 1975</strong></td>
        <td>Common Law Practice</td>
        <td>English courts had no recognized authority to freeze assets prior to judgment (<em>Lister &amp; Co. v. Stubbs</em> rule).</td>
      </tr>
      <tr>
        <td><strong>1975</strong></td>
        <td><em>The Mareva Case</em></td>
        <td>Lord Denning established the jurisdiction to restrain foreign defendants from moving assets out of jurisdiction.</td>
      </tr>
      <tr>
        <td><strong>1979</strong></td>
        <td>Limited Initial Scope</td>
        <td>Initially applied almost exclusively to foreign parties or maritime charterers.</td>
      </tr>
      <tr>
        <td><strong>1980</strong></td>
        <td><em>Rahman v. Abu-Taha</em></td>
        <td>Court of Appeal extended the jurisdiction to domestic British defendants and residents.</td>
      </tr>
      <tr>
        <td><strong>1981</strong></td>
        <td>Supreme Court Act 1981</td>
        <td>Codified statutory recognition under Section 37(3) of the Supreme Court Act (now Senior Courts Act 1981).</td>
      </tr>
      <tr>
        <td><strong>Modern Day</strong></td>
        <td>Worldwide Practice</td>
        <td>Adopted throughout Commonwealth jurisdictions (India, Singapore, Canada, Australia, Hong Kong).</td>
      </tr>
    </tbody>
  </table>
</div>

<h3>8. Mareva Injunction in India</h3>
<p>While Indian civil jurisprudence does not always use the exact nomenclature of “Mareva injunction”, identical freezing principles are actively exercised through statutory provisions in the Code of Civil Procedure, 1908 (CPC):</p>

<ul>
  <li><span class="legal-status-badge check"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></span> <strong>Order 38 Rule 5 (Attachment Before Judgment):</strong> Empowers the civil court to direct the defendant to furnish security, failing which their property is attached if they are attempting to dispose of or remove property outside local limits.</li>
  <li><span class="legal-status-badge check"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></span> <strong>Order 39 Rules 1 &amp; 2 (Temporary Injunctions):</strong> Allows the court to grant orders preventing waste, damage, or alienation of property to preserve the status quo.</li>
  <li><span class="legal-status-badge check"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></span> <strong>Section 151 (Inherent Powers):</strong> Confers inherent authority upon civil courts to pass orders ex debito justitiae (for the ends of justice) or to prevent abuse of the process of the court, including freezing assets where statutory rules leave a procedural vacuum.</li>
</ul>

<h3>9. Landmark Indian Court Cases</h3>
<blockquote class="judicial-quote">
  <ol>
    <li><strong>Mohit Bhargava v. Bharat Bhushan Bhargava (Supreme Court of India):</strong><br/>
    The Supreme Court affirmed that an executing court or civil court possesses authority to restrain a party from transferring properties even when situated outside its territorial jurisdiction, functioning analogous to a Mareva freezing order.</li>
    <li><strong>Popular Jute Exchange Ltd. v. Murlidhar Ratanlal Exports Ltd. (Calcutta High Court):</strong><br/>
    The Calcutta High Court explicitly recognized that Indian courts possess inherent jurisdiction to pass Mareva-type restraining orders preventing the removal of assets from the jurisdiction when it is just and equitable.</li>
    <li><strong>Iridium India Telecom Ltd. v. Motorola Inc. (Bombay High Court):</strong><br/>
    The Bombay High Court held that before granting a freezing order: (i) the debt or liability must be clearly established, (ii) full disclosure must be made, (iii) specific evidence of danger of dissipation must be shown, and (iv) the plaintiff must give an undertaking in damages.</li>
    <li><strong>Indian Oil Corporation Ltd. v. Iranian Offshore Engineering &amp; Construction Co. (Delhi High Court):</strong><br/>
    The Delhi High Court reiterated that freezing orders represent an extraordinary remedy and cannot be issued mechanically; the court must verify both a strong prima facie case and an actual intent to defeat creditors.</li>
    <li><strong>Formosa Plastic Corporation Ltd. v. Ashok Chauhan (Delhi High Court):</strong><br/>
    The court affirmed that where the technical provisions of Order 38 or Order 39 do not squarely fit, the court can invoke its inherent powers under Section 151 CPC to restrain asset dissipation and protect the administration of justice.</li>
  </ol>
</blockquote>

<h3>10. Mareva Injunction vs Attachment Before Judgment</h3>
<div class="table-responsive">
  <table class="blog-table">
    <thead>
      <tr>
        <th>Distinguishing Parameter</th>
        <th>Mareva Injunction</th>
        <th>Attachment Before Judgment (Order 38 Rule 5 CPC)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Legal Nature</strong></td>
        <td>Personal restraining order (in personam) directing the defendant not to act or transfer.</td>
        <td>Direct seizure / custodial attachment (in rem) of identified property by the court.</td>
      </tr>
      <tr>
        <td><strong>Statutory Origin</strong></td>
        <td>English equitable doctrine recognized through common law and inherent jurisdiction.</td>
        <td>Express statutory procedural code enacted under the Code of Civil Procedure, 1908.</td>
      </tr>
      <tr>
        <td><strong>Territorial Reach</strong></td>
        <td>Can extend extraterritorially, including across municipal and international boundaries.</td>
        <td>Generally restricted to property situated within the territorial jurisdiction of the executing court.</td>
      </tr>
      <tr>
        <td><strong>Impact on Title / Possession</strong></td>
        <td>Title and physical possession remain with defendant, but dealing is legally prohibited.</td>
        <td>Custody or formal legal attachment is created; alienations made during attachment are void under Section 64 CPC.</td>
      </tr>
    </tbody>
  </table>
</div>

<h3>11. Worldwide Mareva Injunction (WFO)</h3>
<p>In high-stakes international commercial arbitration, multi-jurisdictional fraud, and global loan defaults, courts issue <strong>Worldwide Freezing Orders (WFO)</strong>.</p>
<p>Under a WFO, the defendant is restrained from disposing of or diminishing assets situated in <em>any jurisdiction across the globe</em> up to a specified monetary ceiling. To prevent international friction, courts incorporate the <strong>Babanaft Proviso</strong> or <strong>Commercial Court Provisos</strong>, ensuring third parties abroad (such as foreign correspondent banks) are not held liable in contempt unless the order is recognized and registered by local courts in their foreign jurisdiction.</p>

<h3>12. Criticism and Judicial Caution</h3>
<p>Because freezing orders have been characterized by jurists as a <em>“nuclear weapon of commercial litigation”</em>, courts exercise strict self-restraint:</p>
<ul>
  <li><strong>Risk of Commercial Paralysis:</strong> Freezing corporate working capital can instantly bankrupt an ongoing legitimate business before trial has even commenced.</li>
  <li><strong>Protection for Ordinary Living &amp; Legal Expenses:</strong> Every properly drafted Mareva injunction must contain clear carve-outs permitting reasonable living expenses, routine operational business expenses, and ordinary legal representation fees.</li>
  <li><strong>Protection Against Harassment:</strong> Creditors cannot utilize the doctrine as an instrument of extortion or improper settlement leverage without meeting the strict evidentiary burden.</li>
</ul>

<h3>13. Importance in Banking Law</h3>
<ul>
  <li><span class="legal-status-badge check"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></span> <strong>Non-Performing Assets &amp; Willful Defaulters:</strong> Crucial in consortium banking and large corporate insolvency when corporate guarantors attempt to strip company assets.</li>
  <li><span class="legal-status-badge check"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></span> <strong>Inter-Bank Fraud &amp; Financial Crime:</strong> Provides swift emergency relief to immobilize illicit fund transfers across correspondent accounts.</li>
  <li><span class="legal-status-badge check"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></span> <strong>Preserving Decrees:</strong> Ensures that when Debt Recovery Tribunals (DRT), Commercial Courts, or Arbitral Tribunals award decrees, recovery is immediate and tangible.</li>
</ul>

<h3>14. Conclusion</h3>
<p>The Mareva injunction represents one of equity's greatest contributions to modern commercial jurisprudence. By closing the procedural loophole that once allowed dishonest debtors to abscond with impunity, it guarantees that judicial decrees maintain practical commercial teeth.</p>

<p>Download Complete Judicial Notes &amp; PDF: <a href="https://teachmelegal.com/wp-content/uploads/2025/10/Mareva-Injunctions-.pdf" rel="noopener noreferrer" target="_blank">Click here to Download Mareva Injunctions PDF</a></p>
$s$, $s$2026-11-17T00:00:00.000Z$s$::timestamptz, $s$2026-11-17T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;

insert into public.blogs (id, slug, category, category_color, title, author, date, read_time, comments_count, views, published, tags, excerpt, content, created_at, updated_at) values ($s$post-5$s$, $s$introduction-to-banking-law$s$, $s$Banking Law$s$, $s$#3b82f6$s$, $s$Introduction to Banking Law$s$, $s$Prashant Jha$s$, $s$September 21, 2025$s$, $s$9 min read$s$, 0, 0, true, $s$["banking","banking law in India","bankinglaw","banking regulation act 1949","rbi act 1934"]$s$::jsonb, $s$Nature, Scope, and Functions of Banking Law — An exhaustive statutory breakdown of Section 5(b) of the Banking Regulation Act 1949, credit creation, and banking as a cornerstone service industry.$s$, $s$
<h2>Introduction to Banking Law</h2>

<div class="table-responsive">
  <table class="blog-table">
    <thead>
      <tr><th>Table of Contents</th></tr>
    </thead>
    <tbody>
      <tr>
        <td>
          <ol style="margin: 0; padding-left: 20px; line-height: 1.8;">
            <li>Nature, Scope, and Functions of Banking Law</li>
            <li>Statutory Definition of Banking under Section 5(b) BRA 1949</li>
            <li>Key Characteristics of Banking Business</li>
            <li>Definition &amp; Types of Financial Institutions (Banks vs NBFCs)</li>
            <li>Primary Functions of Commercial Banks (Deposits, Lending, Credit Creation)</li>
            <li>Secondary Functions (Agency &amp; General Utility Services)</li>
            <li>Banking as a Cornerstone Service Industry (The 5 Service Pillars)</li>
            <li>Significance of Banking in National Economic Development</li>
            <li>Conclusion &amp; Practical Courtroom Perspective</li>
          </ol>
        </td>
      </tr>
    </tbody>
  </table>
</div>

<h3>1. Nature, Scope, and Functions of Banking Law</h3>

<h4>Nature of Banking Law</h4>
<p>Banking law is a specialized branch of mercantile and regulatory jurisprudence comprising statutory enactments, administrative guidelines, and judicial precedents that control how commercial banks and financial institutions operate. It ensures financial stability, systemic trust, monetary policy implementation, and depositor protection.</p>

<ul>
  <li><span class="legal-badge-icon book"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M6 6h10M6 10h10"/></svg></span> <strong>Regulatory Framework:</strong> Establishes comprehensive statutory mandates for licensing, capital adequacy, branch expansion, governance, and inspections under the Banking Regulation Act, 1949.</li>
  <li><span class="legal-badge-icon book"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M6 6h10M6 10h10"/></svg></span> <strong>Customer Protection:</strong> Shields the general public against unfair trade practices, interest usury, unauthorized debits, and insolvencies through the Deposit Insurance and Credit Guarantee Corporation (DICGC).</li>
  <li><span class="legal-badge-icon book"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M6 6h10M6 10h10"/></svg></span> <strong>Monetary Stability:</strong> Facilitates the Reserve Bank of India (RBI) in controlling inflation, domestic liquidity, statutory reserve ratios (CRR and SLR), and bank credit direction.</li>
  <li><span class="legal-badge-icon book"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M6 6h10M6 10h10"/></svg></span> <strong>Statutory Compliance Architecture:</strong> Requires uniform compliance with core legislations:
    <ul>
      <li><em>Banking Regulation Act, 1949</em> (Licensing, Prudential Norms, Liquidation)</li>
      <li><em>Reserve Bank of India Act, 1934</em> (Central Banking, Currency, Credit Control)</li>
      <li><em>Negotiable Instruments Act, 1881</em> (Cheques, Promissory Notes, Bills of Exchange)</li>
      <li><em>Bankers' Books Evidence Act, 1891</em> (Evidentiary admissibility of bank ledgers)</li>
    </ul>
  </li>
</ul>

<h4>Scope of Banking Law</h4>
<p>The operational purview of banking law covers every spectrum of commercial and retail financial intermediation:</p>
<ul>
  <li><strong>Banking Operations &amp; Intermediation:</strong> Statutory parameters for accepting savings/current deposits, credit appraisal, mortgage creation, and collateral security.</li>
  <li><strong>Prudential Regulation &amp; Supervision:</strong> Regulatory power of RBI to perform statutory audits, issue Master Directions, enforce KYC/AML rules, and impose monetary penalties.</li>
  <li><strong>Consumer Rights &amp; Grievance Redressal:</strong> Alternative dispute resolution mechanisms through the Integrated Banking Ombudsman Scheme (RBI BOS) and Consumer Protection Act, 2019.</li>
  <li><strong>Digital Banking &amp; Fintech:</strong> Legal protocols governing electronic clearing, Unified Payments Interface (UPI), National Automated Clearing House (NACH), digital lending guidelines, and Information Technology Act, 2000.</li>
  <li><strong>Debt Recovery &amp; Resolution:</strong> Enforcement remedies under SARFAESI Act, 2002, Recovery of Debts and Bankruptcy Act, 1993 (DRT/DRAT), and the Insolvency and Bankruptcy Code, 2016 (IBC).</li>
</ul>

<h4>Key Functions of Banking Law</h4>
<ol>
  <li><strong>Regulates Institutional Conduct:</strong> Guarantees that public financial institutions operate within bounded statutory limits and maintain minimum capital ratios.</li>
  <li><strong>Shields Depositors:</strong> Imposes fiduciary obligations on bankers and establishes a statutory insurance safety net for retail deposits.</li>
  <li><strong>Transmits Monetary Policy:</strong> Enables smooth transmission of repo rate changes, credit quotas, and priority sector lending allocations.</li>
  <li><strong>Prevents Financial Crime:</strong> Enforces stringent anti-money laundering (PMLA 2002), CFT norms, and reporting of suspicious transaction reports (STRs) to FIU-IND.</li>
  <li><strong>Promotes Equitable Credit Flow:</strong> Directs credit flow towards agriculture, MSMEs, infrastructure, and socio-economically weaker sections.</li>
</ol>

<h3>2. Definition of Banking and Financial Institutions</h3>

<h4>Statutory Definition of Banking</h4>
<p>In India, banking is defined with precision under <strong>Section 5(b) of the Banking Regulation Act, 1949</strong>:</p>

<blockquote class="judicial-quote">
  <p>“‘Banking’ means the accepting, for the purpose of lending or investment, of deposits of money from the public, repayable on demand or otherwise, and withdrawable by cheque, draft, order or otherwise.”<br/>
  — <strong>Section 5(b), Banking Regulation Act, 1949</strong></p>
</blockquote>

<h4>Essential Pillars of the Definition</h4>
<p>For an institution or business to legally qualify as a "Bank" in India, two cumulative conditions must coexist simultaneously:</p>
<ol>
  <li><strong>Acceptance of Deposits from the Public:</strong> The deposits must be collected from the public at large, not merely from shareholders or private members (as in societies or nidhis).</li>
  <li><strong>Purpose Must Be Lending or Investment:</strong> If deposits are accepted merely for safe custody without lending or investing, it is not banking.</li>
  <li><strong>Repayability on Demand:</strong> Funds must be repayable whenever the customer demands (or upon maturity) and must be withdrawable through recognized negotiable instruments (cheques, drafts, pay orders) or electronic payment channels.</li>
</ol>

<h4>Definition &amp; Categorization of Financial Institutions</h4>
<p>A financial institution is any corporate entity or statutory corporation engaged in mobilizing capital, providing credit, managing investments, or underwriting risk in the financial market.</p>

<div class="table-responsive">
  <table class="blog-table">
    <thead>
      <tr>
        <th>Classification</th>
        <th>Institutional Form</th>
        <th>Prominent Indian Examples</th>
        <th>Core Functions</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Commercial Banks</strong></td>
        <td>Public, Private, Foreign, Regional Rural Banks (RRBs)</td>
        <td>SBI, HDFC Bank, Punjab National Bank, ICICI Bank</td>
        <td>Accept all public deposits (CASA, FD), create credit, issue cheque books, provide full payment systems.</td>
      </tr>
      <tr>
        <td><strong>Small Finance &amp; Payment Banks</strong></td>
        <td>Differentiated Banking Licenses</td>
        <td>Airtel Payments Bank, India Post Payments Bank, AU Small Finance Bank</td>
        <td>Financial inclusion; payment banks cannot advance loans or issue credit cards, only accept deposits up to statutory cap.</td>
      </tr>
      <tr>
        <td><strong>NBFCs (Non-Banking Financial Companies)</strong></td>
        <td>Incorporated Companies under Companies Act registered with RBI under Section 45-IA RBI Act</td>
        <td>Bajaj Finance, Muthoot Finance, Tata Capital, L&amp;T Finance</td>
        <td>Provide loans, hire-purchase, infrastructure financing, gold loans; cannot accept demand deposits or issue cheques drawn on themselves.</td>
      </tr>
      <tr>
        <td><strong>Insurance Corporations</strong></td>
        <td>Regulated by IRDAI</td>
        <td>LIC of India, SBI Life, New India Assurance</td>
        <td>Underwrite life, health, and general risks; pool public funds into long-term sovereign and corporate debt.</td>
      </tr>
      <tr>
        <td><strong>Mutual Funds &amp; Pension Funds</strong></td>
        <td>Trusts regulated by SEBI &amp; PFRDA</td>
        <td>SBI Mutual Fund, HDFC Mutual Fund, NPS Trusts</td>
        <td>Aggregate retail savings for deployment into equity, bonds, and government gilts.</td>
      </tr>
    </tbody>
  </table>
</div>

<h4>Key Legal Differences: Banks vs. NBFCs</h4>
<div class="table-responsive">
  <table class="blog-table">
    <thead>
      <tr>
        <th>Comparative Parameter</th>
        <th>Commercial Bank</th>
        <th>Non-Banking Financial Company (NBFC)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Licensing Statute</strong></td>
        <td>Section 22 of Banking Regulation Act, 1949</td>
        <td>Section 45-IA of Reserve Bank of India Act, 1934</td>
      </tr>
      <tr>
        <td><strong>Demand Deposits (Savings &amp; Current)</strong></td>
        <td>Allowed; core component of banking business.</td>
        <td>Strictly prohibited; cannot accept deposits repayable on demand.</td>
      </tr>
      <tr>
        <td><strong>Payment &amp; Settlement System</strong></td>
        <td>Part of RBI clearing houses; can issue cheques drawn on itself.</td>
        <td>Cannot be part of payment settlement or issue cheques on itself.</td>
      </tr>
      <tr>
        <td><strong>Deposit Insurance (DICGC Cover)</strong></td>
        <td>Available (up to ₹5,00,000 per depositor insured).</td>
        <td>Not available; depositors bear unsecured institutional risk.</td>
      </tr>
      <tr>
        <td><strong>Statutory Reserve Ratios (CRR)</strong></td>
        <td>Mandatory maintenance of Cash Reserve Ratio (CRR).</td>
        <td>Exempt from CRR requirements.</td>
      </tr>
    </tbody>
  </table>
</div>

<h3>3. Functions and Significance of Banking in the Economy</h3>

<h4>A. Primary Functions</h4>
<ol>
  <li><strong>Accepting Deposits:</strong>
    <ul>
      <li><em>Savings Bank Accounts:</em> Cultivates thrift and savings among individuals; provides liquidity with modest quarterly interest.</li>
      <li><em>Current Accounts:</em> Operational accounts for merchants, partnerships, and companies with unlimited turnover; no interest is payable.</li>
      <li><em>Fixed Term Deposits (FD):</em> Time liabilities with fixed maturity and guaranteed returns, offering banks predictable long-term funds.</li>
      <li><em>Recurring Deposits (RD):</em> Enables disciplined monthly contributions over fixed tenures for small income earners.</li>
    </ul>
  </li>
  <li><strong>Lending Loans and Advances:</strong>
    <ul>
      <li><em>Cash Credits &amp; Overdrafts:</em> Working capital facilities granted against hypothecation of stock, book debts, or personal securities.</li>
      <li><em>Term Loans:</em> Medium and long-term financing for industrial capital expenditure, real estate, and project machinery.</li>
      <li><em>Retail Advances:</em> Secured mortgages, vehicle loans, and personal unsecured advances.</li>
      <li><em>Priority Sector Advances:</em> Concessional credit directed toward agriculture, renewable energy, and micro-enterprises under RBI mandates.</li>
    </ul>
  </li>
  <li><strong>Credit Creation (Money Multiplier):</strong>
    <p>Banks do not merely act as passive vaults; they multiply money through the fractional reserve banking system. By retaining a statutory fractional reserve (CRR and SLR) and lending out the surplus, bank deposits circulate through the banking chain, creating purchasing power far exceeding physical currency in circulation.</p>
  </li>
  <li><strong>Payment and Clearing Mechanisms:</strong>
    <p>Operating inter-bank settlement rails via Real Time Gross Settlement (RTGS) for high-value transactions, National Electronic Funds Transfer (NEFT), Cheque Truncation System (CTS), and NPCI payment rails (UPI, IMPS, Bharat BillPay).</p>
  </li>
</ol>

<h4>B. Secondary Functions</h4>
<ol>
  <li><strong>Agency Services:</strong>
    <ul>
      <li>Collection of cheques, bills, dividend warrants, and interest coupons as customer's agent.</li>
      <li>Executing standing instructions for recurring payments (utility bills, insurance premiums, SIP debits).</li>
      <li>Acting as executor, trustee, or administrator of estates and wills.</li>
    </ul>
  </li>
  <li><strong>General Utility Services:</strong>
    <ul>
      <li>Safe Deposit Lockers for customer jewellery, deeds, and securities.</li>
      <li>Issuing Letters of Credit (LC) and Bank Guarantees (BG) for domestic and cross-border commercial transactions.</li>
      <li>Foreign Exchange (Forex) dealings, international remittances, and travel cards as Authorized Dealers under FEMA, 1999.</li>
      <li>Merchant banking and underwriting of public share issues.</li>
    </ul>
  </li>
</ol>

<h3>4. Banking as a Service Industry</h3>

<h4>What Constitutes a Service Industry?</h4>
<p>Unlike manufacturing sectors that produce tangible, inventory-based goods, a service industry generates economic value by performing intangible, professional, or financial activities. Banking sits at the nucleus of the modern tertiary service sector.</p>

<h4>The 5 Core Service Characteristics in Banking</h4>
<div class="table-responsive">
  <table class="blog-table">
    <thead>
      <tr>
        <th>Service Characteristic</th>
        <th>Application in Banking Practice</th>
        <th>Practical Legal &amp; Commercial Impact</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Intangibility</strong></td>
        <td>Banking solutions (trust, advisory, liquidity, credit sanction) are intangible contractual relationships.</td>
        <td>Bankers sell security, brand reputation, and confidence rather than physical commodities.</td>
      </tr>
      <tr>
        <td><strong>Inseparability</strong></td>
        <td>Service production and consumption occur simultaneously (e.g., executing an NEFT transfer or ATM withdrawal).</td>
        <td>The consumer actively participates in service delivery; system uptime and security protocols must be flawless.</td>
      </tr>
      <tr>
        <td><strong>Perishability</strong></td>
        <td>Idle bank liquidity or unutilized daily lending capacity cannot be stored or inventoried for tomorrow.</td>
        <td>Unlent capital generates idle interest cost; efficient asset-liability management (ALM) is mandatory.</td>
      </tr>
      <tr>
        <td><strong>Customization &amp; Heterogeneity</strong></td>
        <td>Every borrower profile presents distinct credit risks, collateral structures, and repayment horizons.</td>
        <td>Demands tiered loan products (syndicated corporate loans, MSME schemes, customized home loans).</td>
      </tr>
      <tr>
        <td><strong>Customer Relationship Management (CRM)</strong></td>
        <td>The banker-customer nexus is an ongoing, multi-year relationship founded on mutual fidelity and trust.</td>
        <td>Governed by common law confidentiality, fiduciary duties, and specialized Banking Codes (BCSBI).</td>
      </tr>
    </tbody>
  </table>
</div>

<h3>5. Economic Significance in National Development</h3>
<ul>
  <li><span class="legal-status-badge check"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></span> <strong>Mobilization of Domestic Capital:</strong> Channels scattered household micro-savings into productive industrial and infrastructure capital.</li>
  <li><span class="legal-status-badge check"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></span> <strong>Facilitating Domestic &amp; Global Trade:</strong> Letters of credit, bill discounting, and export credit guarantee international supply chains.</li>
  <li><span class="legal-status-badge check"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></span> <strong>Financial Inclusion &amp; Social Equity:</strong> Initiatives like Pradhan Mantri Jan Dhan Yojana (PMJDY), Direct Benefit Transfers (DBT), and Priority Sector Lending (PSL) bring unbanked rural populations into formal banking.</li>
  <li><span class="legal-status-badge check"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></span> <strong>Job Creation &amp; Digital Transformation:</strong> Drives white-collar employment in compliance, fintech, risk analytics, and retail branch management.</li>
</ul>

<h3>6. Conclusion</h3>
<p>Banking law provides the indispensable structural foundation that prevents systemic collapse, ensures depositor confidence, and balances commercial profitability with national developmental goals. Whether navigating debtor-creditor relations under Section 5(b) BRA 1949 or modern digital payment litigation under the Information Technology Act, a rigorous understanding of banking jurisprudence remains an essential prerequisite for legal practitioners, corporate advisors, and judicial service aspirants alike.</p>

<p>Download Complete Notes on Banking Law: <a href="https://teachmelegal.com/product/3512/" rel="noopener noreferrer" target="_blank">Click here to Download Complete Banking Law Notes</a></p>
$s$, $s$2026-11-16T00:00:00.000Z$s$::timestamptz, $s$2026-11-16T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;

insert into public.blogs (id, slug, category, category_color, title, author, date, read_time, comments_count, views, published, tags, excerpt, content, created_at, updated_at) values ($s$post-6$s$, $s$why-teachmelegal-the-journey-of-making-law-simple$s$, $s$Teachmelegal$s$, $s$#c5a059$s$, $s$Why Teachmelegal? – The Journey Of Making Law Simple$s$, $s$Prashant Jha$s$, $s$September 21, 2025$s$, $s$5 min read$s$, 0, 0, true, $s$["law","Teachmelegal","advocate prashant jha","legal education"]$s$::jsonb, $s$When I started my legal career, one thing became very clear to me — law is often taught in a way that feels complicated and disconnected from real life. How TeachMeLegal was founded to make law simple, visual, and practical.$s$, $s$
<h2>Why Teachmelegal? – The Journey Of Making Law Simple</h2>

<p class="lead-text">
  When I started my legal career, one thing became very clear to me — <strong>law is often taught in a way that feels complicated and disconnected from real life</strong>. Students memorize sections, sub-clauses, and statutory jargon, but they struggle to connect substantive law with real courtroom practice.
</p>

<h3>The Genesis in 2020</h3>
<p>
  In 2020, during the COVID-19 lockdown, I noticed that law students had very few accessible options to learn online. There were only a handful of YouTube channels teaching law, and most of them lacked clarity, pedagogical structure, and visual innovation. This made me reflect deeply:
</p>

<blockquote class="judicial-quote">
  <p>“Why not create a dedicated space where law can be taught in a simple, structured, and practical courtroom-oriented way?”<br/>
  — <strong>Advocate Prashant Jha</strong></p>
</blockquote>

<p>
  That foundational conviction gave birth to <strong>Teachmelegal</strong> (earlier known as <em>Lawyer Prashant</em> on YouTube).
</p>

<h3>Our Core Pedagogical Philosophy</h3>
<p>
  My goal was never just to teach law for rote memorization, but to make it <strong>understandable, engaging, and practically useful</strong>. To achieve this, I pioneered three teaching pillars:
</p>

<ul>
  <li>
    <span class="legal-badge-icon book"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5Z"/><path d="M6 6h10M6 10h10"/></svg></span>
    <strong>Simple Language Instead of Jargon:</strong> Deconstructing complex Latin maxims, archaic legal jargon, and statutory legalese into plain, intuitive explanations.
  </li>
  <li>
    <span class="legal-badge-icon arrow"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg></span>
    <strong>Charts, Visuals, and Timelines:</strong> Replacing walls of text with structured comparison tables, section-by-section breakdown charts, and procedural timelines.
  </li>
  <li>
    <span class="legal-status-badge check"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg></span>
    <strong>Practical Courtroom Insights:</strong> Infusing classroom theory with first-hand experience gained as an active advocate practicing before the <strong>Supreme Court of India, High Courts, District Courts, and Specialized Tribunals (NCLT, DRT, NGT)</strong>.
  </li>
</ul>

<p>
  Over time, Teachmelegal has grown far beyond a YouTube channel. It has blossomed into a thriving <strong>nationwide community of legal scholars</strong> — university law students, judicial service aspirants, and young practicing advocates seeking clarity, structure, and mentorship in their legal journey.
</p>

<h3>What You Can Expect from This Knowledge Portal</h3>
<p>Through our comprehensive articles, visual breakdowns, and notes, we deliver:</p>

<ol>
  <li><strong>Statutory Breakdowns in Plain English:</strong> Deep dives into major procedural and substantive codes (CPC, CrPC/BNSS, IPC/BNS, Evidence Act/BSA, Contract Act, Banking Regulation Act) structured for rapid retention.</li>
  <li><strong>Exam-Tested Strategies:</strong> Structured answer-writing frameworks, case-law citation guides, and revision notes tailored for State Judicial Services (PCS-J) and University LL.B./LL.M. examinations.</li>
  <li><strong>Supreme Court &amp; High Court Landmark Judgments:</strong> Analytical briefs on evolving jurisprudence, constitutional benches, and statutory amendments.</li>
  <li><strong>Chambers Advocacy &amp; Courtroom Realities:</strong> Practical drafting tips, trial litigation wisdom, and ethical guidance from real legal practice.</li>
</ol>

<h3>Final Thought</h3>
<blockquote class="judicial-quote">
  <p>
    Teachmelegal is built on a timeless truth:<br/>
    <strong>Law is the foundation of civil society, and everyone deserves to understand it without fear or confusion.</strong>
  </p>
</blockquote>

<p>
  If you are a law student, judiciary aspirant, or junior practitioner, this platform was built for you. Stay connected, keep reading, and together, let’s demystify the law and make justice accessible.
</p>

<div style="text-align: center; margin: 40px 0 20px 0;">
  <img 
    src="https://teachmelegal.com/wp-content/uploads/2025/09/logo-teachmelegal.com-.png" 
    alt="TeachMeLegal Simplifying Law" 
    style="max-width: 240px; height: auto; display: inline-block; filter: drop-shadow(0 10px 20px rgba(0,0,0,0.15));"
  />
</div>
$s$, $s$2026-11-15T00:00:00.000Z$s$::timestamptz, $s$2026-11-15T00:00:00.000Z$s$::timestamptz) on conflict (id) do nothing;
