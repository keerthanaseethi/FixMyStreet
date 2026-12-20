# FixMyStreet – Public Infrastructure Issue Reporting and Tracking System

FixMyStreet is a full-stack web application developed using the MERN stack. It provides a centralized platform for citizens to report public infrastructure problems and track their resolution. Administrators can manage reported issues, assign them to departments and staff members, and monitor progress, while staff members can update the status of their assigned work.

## 1. Problem Statement

Public infrastructure problems such as potholes, damaged streetlights, overflowing garbage bins, water leakage, and drainage issues are often reported through informal channels. This makes it difficult for citizens to track complaints and for authorities to manage and monitor issue resolution.

FixMyStreet addresses this problem by providing a centralized digital platform for reporting, managing, assigning, and tracking public infrastructure issues.

### Objectives

- Provide a centralized platform for citizens to report infrastructure problems.
- Allow citizens to track the status of their submitted reports.
- Enable administrators to manage issues, departments, and staff members.
- Allow staff members to manage and update their assigned issues.
- Maintain issue status history for better accountability.
- Display reported issue locations using interactive maps.
- Support resolution confirmation and dispute handling.

## 2. Features and Functionality

### Citizen Module

- **Registration and Login:** Citizens can create accounts and securely log in using email and password.
- **Citizen Dashboard:** View personal issue statistics and submitted reports.
- **Report an Issue:** Submit an issue with a title, description, category, address, map-selected coordinates, and optional image.
- **Issue Tracking:** View issue details, current status, location, assignment information, and resolution details.
- **Search and Filtering:** Search and filter reported issues using available options.
- **Upvoting:** Toggle upvotes on issues through an authenticated API.
- **Issue Withdrawal:** Withdraw eligible, unassigned issues with a mandatory reason.
- **Resolution Confirmation:** Confirm or dispute the resolution of an eligible issue, subject to ownership and status validation.
- **Map Discovery:** View issue locations on an interactive map with category and status filters.

### Administrator Module

- **Admin Dashboard:** View system statistics, issue counts, workload information, and an all-issues map.
- **Issue Management:** Search, filter, review, and manage reported issues.
- **Issue Assignment:** Assign issues to suitable departments and staff members.
- **Status Management:** Update issue statuses according to backend validation rules.
- **Department Management:** Create, edit, and delete departments, subject to database reference checks.
- **Staff Management:** Create staff accounts, update staff details, assign departments, and activate or deactivate accounts.
- **Role-Based Access:** Administrative pages and APIs are protected by authentication and role authorization.

### Staff Module

- **Staff Dashboard:** View assigned-issue statistics and assigned work.
- **Assigned Issue Management:** View and manage issues assigned to the logged-in staff member.
- **Progress Updates:** Update issue status through permitted transitions with required notes.
- **Resolution Details:** Provide resolution information when completing assigned work.
- **Evidence Upload:** Upload before-work and after-work image evidence where supported.
- **Work History:** View resolved assigned issues.
- **Access Restrictions:** Staff members can access only authorized staff operations and their assigned issues.

## 3. Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JSON Web Token (JWT) |
| Password Hashing | bcryptjs |
| HTTP Client | Axios |
| Frontend Routing | React Router |
| Maps | Leaflet, React Leaflet, OpenStreetMap |
| File Upload | Multer |
| Image Storage | Cloudinary |
| Configuration | dotenv |
| API Security | Authentication and role-based authorization middleware |
| Development Tools | Visual Studio Code, Postman, MongoDB Compass |
| Code Quality | ESLint |

## 4. Application Architecture

FixMyStreet follows a client-server architecture consisting of a React frontend, Express backend, MongoDB database, and external services.

### Frontend – React.js

The frontend provides separate interfaces for citizens, administrators, and staff. It handles navigation, forms, dashboards, issue management, and map visualization. Axios is used to communicate with backend APIs.

### Backend – Node.js and Express.js

The backend provides REST APIs for authentication, issue management, department management, staff operations, and image uploads. It handles request validation, business logic, authentication, and authorization.

### Database – MongoDB

MongoDB stores user accounts, departments, reported issues, location coordinates, status history, and resolution information. Mongoose is used to define schemas and interact with the database.

### External Services

- **Cloudinary:** Stores uploaded issue images and staff evidence images.
- **OpenStreetMap:** Provides map tiles displayed through Leaflet.

### Architecture Diagram

```mermaid
flowchart TD
    U[Citizen / Administrator / Staff]
    FE[React + Vite Frontend]
    API[Express REST API]
    AUTH[JWT Authentication and Role Authorization]
    DB[(MongoDB Database)]
    CLOUD[Cloudinary Image Storage]
    MAP[OpenStreetMap Tiles]

    U --> FE
    FE -->|Axios Requests| API
    API --> AUTH
    AUTH --> DB
    API -->|Image Upload| CLOUD
    CLOUD -->|Secure Image URL| API
    FE -->|Map Tiles| MAP
```

### Issue Management Workflow

1. A citizen registers and logs into the application.
2. The citizen submits an infrastructure issue with relevant details and location.
3. The issue is stored in MongoDB.
4. An administrator reviews the issue and assigns it to a department and staff member.
5. The assigned staff member updates the progress and resolution details.
6. The citizen can confirm or dispute an eligible resolution.

Issue status transitions and access permissions are validated by the backend.

## 5. Project Structure

```text
FixMyStreet/
|
|-- client/
|   |-- public/
|   |-- src/
|   |   |-- assets/
|   |   |-- components/
|   |   |-- pages/
|   |   |   |-- admin/
|   |   |   |-- staff/
|   |   |-- services/
|   |   |   |-- api.js
|   |   |-- App.jsx
|   |   |-- main.jsx
|   |-- package.json
|   |-- vite.config.js
|
|-- server/
|   |-- config/
|   |   |-- db.js
|   |-- controllers/
|   |-- middleware/
|   |-- models/
|   |-- routes/
|   |-- services/
|   |   |-- uploadImage.js
|   |-- utils/
|   |-- .env.example
|   |-- package.json
|   |-- server.js
|
|-- postman/
|-- .gitignore
|-- README.md
```

## 6. Prerequisites

Install the following software and services:

- Node.js (version 18 or later recommended)
- npm
- MongoDB local installation or MongoDB Atlas account
- Cloudinary account for image upload functionality
- Git
- Visual Studio Code (recommended)

## 7. Installation and Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/keerthanaseethi/FixMyStreet
cd FixMyStreet
```

### Step 2: Install Backend Dependencies

```bash
cd server
npm install
```

### Step 3: Install Frontend Dependencies

Open another terminal from the project root:

```bash
cd client
npm install
```

### Step 4: Configure Environment Variables

Create a `.env` file inside the `server` directory using the `server/.env.example` template.

Add the following configuration:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Replace the placeholders with your actual configuration values.

**Security:** Never upload your actual `.env` file, database credentials, JWT secret, or Cloudinary API secret to GitHub.

### Step 5: Configure MongoDB

Choose one of the following options:

- **Local MongoDB:** Use a local connection string such as `mongodb://127.0.0.1:27017/fixmystreet`.
- **MongoDB Atlas:** Create a database and configure its connection string in `MONGO_URI`.

Ensure MongoDB is running and accessible before starting the backend.

### Step 6: Configure Cloudinary

Create a Cloudinary account and configure the cloud name, API key, and API secret in `server/.env`.

Cloudinary is used to store uploaded issue images and staff evidence images.

## 8. Running the Application

Run the frontend and backend in separate terminals.

### Start the Backend

```bash
cd server
npm run dev
```

The backend normally runs at:

`http://localhost:5000`

### Start the Frontend

```bash
cd client
npm run dev
```

The frontend normally runs at:

`http://localhost:5173`

Open the frontend URL in your browser to access FixMyStreet.

### Frontend Quality Checks

```bash
cd client
npm run lint
npm run build
npm run preview
```

The backend currently does not have a configured automated test suite. Its existing test script is a placeholder.

## 9. Security and Validation

The application includes the following security and validation mechanisms:

- Password hashing using bcryptjs.
- JWT-based authentication.
- Role-based access control for citizens, staff, and administrators.
- Inactive-account restrictions.
- Email normalization and duplicate-account handling.
- MongoDB ObjectId validation.
- Issue ownership and staff-assignment validation.
- Issue status transition validation.
- Required notes and reasons for applicable actions.
- Image MIME-type validation and a 5 MB upload limit.
- Centralized API error handling.
- Sensitive password fields excluded from normal user responses.

## 10. Testing and Validation

The following development checks were reported as executed.

### Checks Executed

| Test | Command | Result |
|---|---|---|
| Backend syntax validation | `node --check` on selected backend files | Passed |
| Frontend linting | `npm run lint` | Passed |
| Frontend production build | `npm run build` | Passed |
| Backend production dependency audit | `npm audit --omit=dev` | 0 vulnerabilities reported |


## 11. Known Limitations and Future Improvements

### Current Limitations

- Automated backend API and frontend UI test suites are not configured.
- The frontend API base URL currently uses a local development address.
- Issue listing and detail endpoints require authentication.
- Image upload features depend on valid Cloudinary configuration.
- Map and role-based issue visibility require runtime verification.
- Notification delivery is not implemented.

### Future Improvements

- Introduce automated API and frontend testing.
- Add email or in-app notifications.
- Implement pagination for large issue lists.
- Introduce map marker clustering.
- Configure production deployment.
- Extend reporting and analytics capabilities.

These are possible future enhancements and are not claimed as implemented features.

## 12. AI-Assisted Development Experience

AI-assisted development tools were used during selected stages of the project to support code understanding, implementation, debugging, and code review.

The generated suggestions and code changes were reviewed during development, and available validation checks were performed.


## 13. Code0 Development Activities

The following table must contain genuine activities performed using the Code0 VS Code extension.

| No. | Development Activity | How Code0 Assisted | Verification / Outcome |
|---|---|---|---|
| 1 | FixMyStreet Landing Page | Provided a prompt to replace the default Vite starter screen with a project-specific landing page representing the FixMyStreet application. | Reviewed the generated page and its integration with the existing React application. |
| 2 | Citizen Dashboard Design | Assisted in redesigning the dashboard with a sidebar, welcome section, statistics cards, reported issues, search, filters, and responsive layout while preserving existing authentication and API functionality. | Checked dashboard layout, navigation, and existing citizen functionality. |
| 3 | Report New Issue Page | Assisted in improving the issue reporting interface, including form organization, input fields, category selection, location picker, image selection, and submission experience. | Reviewed the form structure and its integration with the existing issue reporting API. |
| 4 | Issue Details and Tracking Page | Assisted in improving the issue details interface to present issue information, status, location, tracking information, and available citizen actions. | Reviewed the component structure and existing issue tracking functionality. |
| 5 | Sidebar Navigation | Assisted in improving shared sidebar navigation and changing the Report Issue page navigation to provide a Back to Dashboard action instead of logout. | Checked sidebar navigation behavior and confirmed the navigation and withdrawal workflow worked during manual testing. |




## 14. Screenshots and Demonstration

Application screenshots should be captured from the running application and added to a folder named `docs/screenshots/`.


| Screen | Screenshot Filename |
|---|---|
| Login and Registration | `login-register.jpeg` |
| Citizen Dashboard | `citizen-dashboard.jpeg` |
| Issue Reporting | `report-issue.jpeg` |
| Admin Dashboard | `admin-dashboard.jpeg` |
| Admin Issue Management | `admin-issues.jpeg` |
| Staff Dashboard | `staff-dashboard.jpeg` |


## 15. GitHub Repository 
Project Repository: https://github.com/keerthanaseethi/FixMyStreet

## 16. Conclusion

FixMyStreet provides a centralized platform for reporting and managing public infrastructure issues. It connects citizens, administrators, and staff through role-based workflows, enabling issue reporting, assignment, progress tracking, resolution updates, and location-based visualization.

The project demonstrates the practical application of the MERN stack, REST API development, MongoDB database management, JWT authentication, role-based authorization, image uploads, and interactive maps to address a real-world public infrastructure problem.
