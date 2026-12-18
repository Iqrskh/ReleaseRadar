# ReleaseRadar – Deployment & Incident Management Platform

## About the Project

ReleaseRadar is a full-stack web application that I developed as part of a Software Developer Internship practical assessment.

The idea behind this project was to build a single platform where software teams can manage their projects, keep track of deployments, check release readiness, and handle application incidents without switching between different tools.

While working on this project, I wanted to understand how the frontend, backend, database, and authentication system work together in a real-world application.

With ReleaseRadar, users can create and manage projects, maintain deployment records, track readiness through checklists, report incidents, and view their recent activities through a centralized dashboard.

The application is built using the MERN stack (MongoDB, Express.js, React.js, and Node.js).

## Features

The application currently includes the following features:

- **User Authentication:** User registration and login using JWT authentication and password hashing with bcryptjs.
- **Project Management:** Create, view, update, and delete project records.
- **Deployment Management:** Create deployment records, select environments, and update deployment statuses.
- **Deployment Readiness:** Create checklist items, mark them as completed, reopen or delete them, and view the calculated readiness percentage.
- **Incident Management:** Report application incidents, assign severity levels, and update incident statuses.
- **Activity History:** Keep track of important actions performed across projects, deployments, checklists, and incidents.
- **Global Search:** Search for projects, deployments, and incidents from the workspace.
- **Dashboard:** View project statistics, deployment information, readiness progress, and recent workspace activity.
- **Settings:** View account information and securely log out.

## Application Screenshots

Here are some screenshots of the application during development.

### 1. Dashboard

The dashboard provides an overview of projects, deployments, readiness progress, and recent workspace activities.

![Dashboard](screenshots/dashboard.png)

![Dashboard Details](screenshots/dashboard-details.png)

### 2. Project Management

The project management section allows users to create, view, edit, and delete their projects.

![Projects](screenshots/projects.png)

### 3. Deployment Management

Users can create deployment records and track their deployment statuses.

![Deployments](screenshots/deployments.png)

### 4. Deployment Readiness

The readiness section helps users track release preparation through checklist items and completion percentages.

![Deployment Readiness](screenshots/readiness.png)

### 5. Incident Management

Users can report application incidents, assign severity levels, and update their status as they are handled.

![Incidents](screenshots/incidents.png)

![Incident Details](screenshots/incidents-details.png)

### 6. Activity History

The activity history section displays recent actions performed within the workspace.

![Activity History](screenshots/activity.png)

![Activity Details](screenshots/activity-details.png)

### 7. Settings

The settings page displays account information and provides an option to manage the current account session.

![Settings](screenshots/settings.png)

## Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- CSS
- Axios
- React Router DOM
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcryptjs

### Development Tools
- Visual Studio Code
- Git and GitHub
- MongoDB Atlas
- CodeZero AI

## Project Structure

```text
ReleaseRadar/
│
├── frontend/
│   └── src/
│       ├── components/
│       ├── context/
│       ├── pages/
│       ├── services/
│       ├── App.jsx
│       └── App.css
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   └── server.js
│
├── screenshots/
│   ├── dashboard.png
│   ├── dashboard-details.png
│   ├── projects.png
│   ├── deployments.png
│   ├── readiness.png
│   ├── incidents.png
│   ├── incidents-details.png
│   ├── activity.png
│   ├── activity-details.png
│   └── settings.png
│
├── README.md
└── .gitignore
```

## Getting Started

If you would like to run ReleaseRadar locally, follow the steps below.

### Requirements

- Node.js and npm
- MongoDB Atlas account or a local MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Iqrskh/ReleaseRadar
cd ReleaseRadar
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `backend` folder.

Add the following configuration:

```env
PORT=5001
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1d
```

Replace the placeholder values with your own MongoDB connection string and JWT secret.

**Note:** Never upload your `.env` file or expose your database credentials or JWT secret.

### 4. Start the Backend Server

```bash
npm run dev
```

The backend server will run at:

`http://localhost:5001`

### 5. Install and Start the Frontend

Open another terminal and navigate to the frontend folder:

```bash
cd frontend
npm install
npm run dev
```

Open the application in your browser:

`http://localhost:5173`

## Testing

During development, I tested the main application workflows to make sure the features worked as expected.

The following functionalities were tested:

- User registration, login, and logout.
- Creating, editing, and deleting projects.
- Creating deployments and updating deployment statuses.
- Adding, completing, reopening, and deleting readiness checklist items.
- Calculating and displaying deployment readiness scores.
- Reporting incidents and updating their statuses.
- Checking incident summary counts.
- Viewing activity history.
- Verifying that changes persist after refreshing the application.

## AI-Assisted Development

I also used CodeZero AI as a development assistant during the project.

It helped me review parts of the backend structure, investigate a MongoDB connection issue, and understand the JWT authentication implementation and its responses.

I did not rely on AI suggestions without checking them. I reviewed the relevant suggestions and independently tested the application functionality.

Using AI as a development assistant also helped me understand how to investigate errors and approach technical problems more effectively.

## Current Limitations

Although the main application workflows are implemented, there are a few areas that I would like to improve.

- **Forgot Password:** The Forgot Password option is present on the login page, but the functionality is not implemented yet. If I get the opportunity to continue developing this project, I would like to implement a complete password reset process with email verification.
- **Email Notifications:** Email notifications for deployment updates and incidents are not implemented.
- **Actual Deployment:** ReleaseRadar manages deployment records and statuses, but it does not perform actual application deployments.
- **Live Monitoring:** Real-time cloud infrastructure monitoring is not currently included.

## Future Improvements

There are several features I would like to explore in future versions of ReleaseRadar:

- Complete password reset and email verification.
- Email notifications for incidents and deployments.
- CI/CD pipeline integration.
- Real-time incident and infrastructure monitoring.
- Role-based access control.
- More detailed analytics and reporting.

## Project Details

**Project Name:** ReleaseRadar  
**Project Type:** Full-Stack Web Application  
**Technology:** MERN Stack  
**Purpose:** Software Developer Internship Practical Assessment  

---

## What I Learned

Building ReleaseRadar gave me an opportunity to work on a complete full-stack application rather than focusing on only frontend or backend development.

Through this project, I gained practical experience with React, Node.js, Express.js, MongoDB, REST APIs, authentication, and connecting different parts of an application.

I also learned more about debugging, testing application workflows, handling database operations, and organizing a project into a structured codebase.

There is still room to improve the application, but this project has been a valuable learning experience and a chance to apply what I have learned in practice.

**Thank you for taking the time to explore ReleaseRadar!**