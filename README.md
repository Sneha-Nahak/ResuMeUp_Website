# ResuMeUp

ResuMeUp is a React web app for creating, saving, and preparing a professional resume. This repository contains the frontend; the API is maintained separately.

**Live demo:** https://resu-me-up-website.vercel.app  
**Frontend repository:** https://github.com/Sneha-Nahak/ResuMeUp_Website  
**Backend repository:** https://github.com/Sneha-Nahak/ResuMe_Up_Backend

## Current features

- **Authentication:** Register and log in with email and password. The signed-in user and token persist in browser local storage, and dashboard routes are protected.
- **Resume workspace:** A dashboard with a welcome page, resume builder, templates entry, and help center.
- **Resume builder:** Enter personal details, education, experience, skills, and projects. Add or remove repeated entries, review a live resume preview, and save or load resume data through the API.
- **Print and PDF:** The Download action saves the resume and opens the browser print dialog. Choose “Save as PDF” there to create a PDF.
- **Help center:** Search FAQ answers and filter by topic, on the public FAQ page or in the dashboard.
- **Home page:** Includes the About section and an interactive overview of the resume-building process.
- **Contact and legal pages:** Contact Us prepares a message in the visitor's email app. Privacy Policy and Terms of Service pages are available.
- **Responsive navigation and layouts** for the public site and dashboard.

The Templates, Career Tips, and Blog pages are present, but currently show “coming soon” content.

## Routes

| Route | Description |
| --- | --- |
| `/` | Home |
| `/login` | Sign in |
| `/register` | Create an account |
| `/dashboard` | Signed-in welcome page |
| `/dashboard/builder` | Signed-in resume builder |
| `/dashboard/templates` | Templates page in the dashboard |
| `/dashboard/faq` | Dashboard help center |
| `/builder` | Protected redirect to `/dashboard/builder` |
| `/templates` | Templates page |
| `/career-tips` | Career Tips placeholder |
| `/blog` | Blog placeholder |
| `/faq` | Searchable FAQ |
| `/contact-us` | Contact form |
| `/privacy-&-policy` | Privacy Policy |
| `/terms-of-service` | Terms of Service |

All `/dashboard/*` routes require a signed-in user.

## Tech stack

- React 19 and Vite 7
- React Router 7
- Axios for authentication requests
- React Icons
- `react-to-print` for printing and PDF output through the browser
- CSS

## Project structure

```text
ResuMeUp_Website/
├── public/
│   └── resumemeup-mark.svg
├── src/
│   ├── assets/
│   │   ├── form-bg.jpg
│   │   └── resume-image.png
│   ├── components/
│   │   ├── AboutSection.jsx
│   │   ├── BackgroundHome.jsx
│   │   ├── Footer.jsx
│   │   ├── ImageParticles.jsx
│   │   ├── LogoutConfirmation.jsx
│   │   ├── Navbar.jsx
│   │   ├── OurServices.jsx
│   │   ├── ProtectedRoute.jsx
│   │   └── RibbonCard.jsx
│   ├── context/
│   │   ├── ResumeContext.jsx
│   │   └── UserContext.jsx
│   ├── pages/
│   │   ├── Blog.jsx
│   │   ├── CareerTips.jsx
│   │   ├── ContactUs.jsx
│   │   ├── Dashboard.jsx
│   │   ├── FAQ.jsx
│   │   ├── Home.jsx
│   │   ├── Login.jsx
│   │   ├── PrivacyAndPolicy.jsx
│   │   ├── Register.jsx
│   │   ├── ResumeBuilder.jsx
│   │   ├── Templates.jsx
│   │   └── TermsOfService.jsx
│   ├── styles/
│   │   ├── aboutSection.css
│   │   ├── blog.css
│   │   ├── careerTips.css
│   │   ├── contactUs.css
│   │   ├── dashboard.css
│   │   ├── faq.css
│   │   ├── footer.css
│   │   ├── form.css
│   │   ├── home.css
│   │   ├── logoutConfirmation.css
│   │   ├── navbar.css
│   │   ├── ourServices.css
│   │   ├── privacyPolicy.css
│   │   ├── resume.css
│   │   ├── ribbonCard.css
│   │   ├── templates.css
│   │   └── termsOfService.css
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── vercel.json
└── vite.config.js
```

## Getting started

### Prerequisites

- Node.js (current LTS recommended)
- npm

### Install and run

```bash
git clone https://github.com/Sneha-Nahak/ResuMeUp_Website.git
cd ResuMeUp_Website
npm install
npm run dev
```

Vite prints the local development URL in the terminal, usually `http://localhost:5173`.

### Backend configuration

Resume save and fetch use the `VITE_BACKEND_API_URL` environment variable. Create a `.env.local` file in the project root and set it to the backend save endpoint:

```env
VITE_BACKEND_API_URL=https://your-backend-host/api/resume/save
```

The app derives the fetch endpoint by replacing `/save` with `/fetch`. Authentication requests currently use the hosted backend URL defined in `src/context/UserContext.jsx`; changing `VITE_BACKEND_API_URL` configures resume persistence, not the login or registration endpoint.

### Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production app into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

## Deployment

The frontend is configured for Vercel. The `vercel.json` rewrite sends app routes to the SPA entry point. The backend is deployed separately; see the [backend repository](https://github.com/Sneha-Nahak/ResuMe_Up_Backend) for its setup and API details.

## Author

**Sneha Nahak**  
Full Stack Developer | MERN Stack Developer | UI/UX Designer

[GitHub](https://github.com/Sneha-Nahak)

## License

Copyright (c) 2026 Sneha Nahak. All rights reserved.
This repository and its code or assets may not be copied, forked, redistributed, or presented as your own without prior written permission.
