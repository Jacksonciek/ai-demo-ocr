# AI OCR Suite — Demo Flow

## Overview

AI OCR Suite is an admin dashboard for an online store that brings three AI capabilities into one workflow:

1. **RAG chatbot on WhatsApp:** answers customer questions from the store's own documents (catalog, return policy, payment guide, FAQ), always citing the source document and page.
2. **Document OCR:** extracts key data (invoice number, date, customer, total) from invoices, store receipts, and transfer receipts.
3. **Customer service automation:** chatbot conversations turn directly into admin work, such as return tickets, payment verification, or follow-up tickets for questions that need a human.

The original version runs on the OpenAI API and a backend. The published version is an **interactive demo**: visitors pick prepared scenarios. No login, API key, or file upload is needed.

## Big picture

```
Customer (WhatsApp)
      ↓
AI Chatbot (reads the knowledge base)
      ↓
├─ General question   → answer + source document (RAG)
├─ Return request     → ticket in Pending Tasks
├─ Payment proof      → AI OCR verification → invoice marked PAID
└─ Special request    → ticket in Follow Up (handled by a human)
```

## First-visit guided tour

Every time the page is opened or refreshed, an interactive 12-step tour starts automatically. With each **Next**, it moves to the relevant page and spotlights the exact element it explains: the KPIs, the knowledge base documents, the chatbot (where it asks a live example question and shows the cited answer), Pending Tasks, Documents, OCR, and Follow Up. Visitors can go **Back**, **Skip** at any time, and reopen the tour with the **?** button in the navbar. On phones, the explanation appears as a bottom sheet.

A pulsing **Demo mode** badge sits in the bottom-left corner, and every page ends with the copyright notice: "© 2026 Jackson Lawrence. All rights reserved. Licensed for viewing only. No use without written permission."

## Demo script (suggested order, about 5 minutes)

### 1. Dashboard: the overview
- Show the KPIs: total documents, processed documents, pending tasks, and unverified payments.
- These numbers change after running the chatbot scenarios.

### 2. Knowledge Base: what the bot knows
- Open **Knowledge Base**.
- There are 4 store documents: Catalog A, Return Policy, Payment Guide, and Customer Service FAQ.
- Click a document to read it in the viewer.
- Key message: the bot answers only from these documents and doesn't make things up.

### 3. AI Smart Chatbot: the core of the demo
Open **AI Smart Chatbot**. Visitors pick a question from the buttons. The bot shows a typing indicator, then the answer appears gradually, like a real chatbot.

| Question | What it shows |
|---|---|
| 🛒 **Ask Price**: "How much is Item A?" | RAG answer: Rp 150,000, sourced from *Catalog A p. 3*. Click **View source** to open the PDF at that exact page. |
| 📦 **How to Order** | The bot summarizes the ordering steps from the catalog. |
| 🔄 **Return Item** | The bot explains the return rules (damaged or wrong size, within 7 days) and asks for a photo. Once the photo is sent, **a return ticket is created automatically**. |
| 💰 **Payment Proof** | The customer sends a transfer receipt, AI OCR verifies the amount, and invoice INV-2024-005 becomes **PAID**. |
| ❓ **Payment Rejected** | The bot explains what happens when the amount doesn't match. |
| 🙋 **Custom Order** | A question beyond the bot's scope. The bot acknowledges its limit and **creates a follow-up ticket** for the support team (within 24 hours). |

After a ticket is created, a notification appears with a shortcut to the related admin page. **Reset chat** starts the conversation over.

### 4. Pending Tasks: handling the return
- The "Return - Damaged Item (WA)" ticket from step 3 appears here.
- Click **Resolve**, and the status changes from *pending* to *resolved*.

### 5. Documents: OCR results and payment verification
- The invoice OCR table shows the new INV-2024-005 row from the chatbot.
- Payment Proofs shows the new payment with status *paid*.
- Admins can **Accept** or **Reject** OCR results and payment proofs manually.
- Click a document to see its details and the extraction preview.

### 6. OCR: document extraction
- Pick a sample: an invoice, a store receipt, or a transfer receipt.
- The status moves *queued → processing → success*, then shows the extracted fields (invoice number, date, customer, total), the confidence score, and the full text.
- Click **View original file** to compare the OCR result with the document.

### 7. Follow Up: escalation to a human
- The custom order ticket from the chatbot appears with a *needs attention* label.
- Click **Mark Done** once it's handled.

### 8. Reset demo
- The **Reset demo** button in the navbar restores all data to its original state. Use it before the next demo.

## Selling points (for the portfolio description)

- **Answers you can verify:** every chatbot answer cites the source document and page, and the source opens in one click.
- **A bot that knows its limits:** questions it can't answer are escalated to a human instead of guessed.
- **From chat straight to work:** returns, payments, and escalations land in the admin panel automatically.
- **OCR for financial documents:** invoices, receipts, and transfer receipts are extracted and matched against invoices.
- **One dashboard:** chatbot, documents, OCR, and tickets are managed in one place, with a responsive layout for desktop and mobile.

## Demo notes

- All documents and data in the demo are fictional.
- Chatbot questions and OCR results are prepared in advance. The original version accepts any question and uploaded files, and processes them with the OpenAI API and a backend.
- Changes visitors make are stored only in their own browser.
