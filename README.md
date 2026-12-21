# ResuMeUp

ResuMeUp is a React web app for creating, saving, and preparing a professional resume. This repository contains the frontend; the API is maintained separately.

**Live demo:** https://resu-me-up-website.vercel.app  
**Frontend repository:** https://github.com/Sneha-Nahak/ResuMeUp_Website  
**Backend repository:** https://github.com/Sneha-Nahak/ResuMe_Up_Backend

## Current features

- **Authentication and sessions:** Register and sign in with email and password. Dashboard routes require a signed-in user. A session expires six hours after login or registration.
- **Resume workspace:** A dashboard with the welcome page, resume builder, template gallery, and help center.
- **Guided resume builder:** Complete Contact, Education, Experience, Skills, Projects, Template, and Review steps. Add or remove repeated entries, use the live preview, and save or load one resume per account through the API. On small screens, use Previous and Next; the stepper is hidden.
- **Resume templates:** Choose Modern, Classic, or Minimal in the builder. The Templates page also provides a gallery, and its buttons open the builder with the chosen template selected.
- **Accent colors:** Modern supports preset colors and a custom color chooser. Classic and Minimal remain monochrome. The selected color is included in the preview and download.
- **Drafts and PDF:** Save draft stores changes. Download saves the resume and opens the browser print dialog after a successful save. Choose Save as PDF there; the print layout uses A4 paper.
- **Help center:** Search and filter FAQ answers on the public FAQ page or in the dashboard.
- **Home page:** Includes the About section and an interactive overview of the resume-building process.
- **Contact and legal pages:** Contact Us prepares a message in the visitor's email app. Privacy Policy and Terms of Service pages are available.
- **Responsive navigation and layouts** for the public site and dashboard.

Career Tips and Blog pages are present as coming-soon placeholders.

## Routes

| Route | Description |
| --- | --- |
| / | Home |
| /login | Sign in |
| /register | Create an account |
| /dashboard | Signed-in welcome page |
| /dashboard/builder | Signed-in resume builder |
| /dashboard/templates | Template gallery in the dashboard |
| /dashboard/faq | Dashboard help center |
| /builder | Protected redirect to /dashboard/builder |
| /templates | Template gallery |
| /career-tips | Career Tips placeholder |
| /blog | Blog placeholder |
| /faq | Searchable FAQ |
| /contact-us | Contact form |
| /privacy-&-policy | Privacy Policy |
| /terms-of-service | Terms of Service |

All /dashboard/* routes require a signed-in user.

## Tech stack

- React 19 and Vite 7
- React Router 7
- Axios for authentication requests
- React Icons
- react-to-print for printing and PDF output through the browser
- CSS and the browser's native color input for custom accent colors

## Project structure

    ResuMeUp_Website/
      public/
        resumemeup-mark.svg
      src/
        assets/
          form-bg.jpg
          resume-image.png
        components/
          AboutSection.jsx
          BackgroundHome.jsx
          FeedbackDialog.jsx
          Footer.jsx
          ImageParticles.jsx
          LogoutConfirmation.jsx
          MonthYearPicker.jsx
          Navbar.jsx
          OurServices.jsx
          ProtectedRoute.jsx
          RibbonCard.jsx
        context/
          ResumeContext.jsx
          UserContext.jsx
        pages/
          Blog.jsx
          CareerTips.jsx
          ContactUs.jsx
          Dashboard.jsx
          FAQ.jsx
          Home.jsx
          Login.jsx
          PrivacyAndPolicy.jsx
          Register.jsx
          ResumeBuilder.jsx
          Templates.jsx
          TermsOfService.jsx
        resume-templates/
          ResumeDocument.jsx
          TemplateChooser.jsx
          registry.js
          resumeTemplates.css
        styles/
          aboutSection.css
          blog.css
          careerTips.css
          contactUs.css
          dashboard.css
          faq.css
          footer.css
          form.css
          home.css
          logoutConfirmation.css
          navbar.css
          ourServices.css
          privacyPolicy.css
          resume.css
          ribbonCard.css
          templates.css
          termsOfService.css
        utils/
          authValidation.js
        App.css
        App.jsx
        index.css
        main.jsx
      .gitignore
      eslint.config.js
      index.html
      package.json
      package-lock.json
      vercel.json
      vite.config.js

## Getting started

### Prerequisites

- Node.js (current LTS recommended)
- npm

### Install and run

    git clone https://github.com/Sneha-Nahak/ResuMeUp_Website.git
    cd ResuMeUp_Website
    npm install
    npm run dev

Vite prints the local development URL in the terminal, usually http://localhost:5173.

### Backend configuration

Resume save and fetch use the VITE_BACKEND_API_URL environment variable. Create a .env.local file in the project root and set it to the backend resume save endpoint:

    VITE_BACKEND_API_URL=https://your-backend-host/api/resumes

The builder posts resume data to this URL and loads data from the corresponding resume collection endpoint. Authentication requests use the hosted backend URL defined in src/context/UserContext.jsx; changing VITE_BACKEND_API_URL configures resume persistence, not the login or registration endpoint.

The resume API should preserve the templateId and accentColor fields. templateId is one of modern, classic, or minimal. accentColor must accept a six-digit hex color such as #188b7f, including custom colors selected in the builder.

### Available scripts

| Command | Description |
| --- | --- |
| npm run dev | Start the Vite development server |
| npm run build | Build the production app into dist/ |
| npm run preview | Preview the production build locally |
| npm run lint | Run ESLint |

## Deployment

The frontend is configured for Vercel. The vercel.json rewrite sends app routes to the SPA entry point. The backend is deployed separately; see the backend repository for its setup and API details.

## Author

**Sneha Nahak**  
Full Stack Developer | MERN Stack Developer | UI/UX Designer

GitHub: https://github.com/Sneha-Nahak

## License

Copyright (c) 2026 Sneha Nahak. All rights reserved.  
This repository and its code or assets may not be copied, forked, redistributed, or presented as your own without prior written permission.
