# SecuraCore: Technical Documentation CSC843 (Francis Adegbe)

## 1. System Overview
**SecuraCore** is a React-based Single Page Application (SPA) designed to demonstrate fundamental principles of computer security. Rather than an enterprise security product, it acts as an interactive, high-fidelity proof-of-concept illustrating three core security pillars: **Authentication**, **Access Control**, and **Non-Repudiation**. 

---

## 2. Technical Architecture & Tech Stack

The system follows a modern front-end architecture pattern:
*   **Framework:** Built on **React.js**.
*   **Build Tool:** Bundled using **Vite**, optimizing local development and production builds.
*   **Component Structure:** The logic resides entirely on the client side, utilizing functional React components and React Hooks (`useState`, `useEffect`) for state management.
*   **Routing:** Instead of using an external library like `react-router-dom`, navigation is managed conditionally via an `activeTab` state variable, allowing smooth transitions between internal views.
*   **Styling & UI:** 
    *   **Vanilla CSS**: Utilizes modern CSS variables (`index.css`) establishing a design token system.
    *   **Animations**: Employs `framer-motion` for micro-interactions, state transitions, and component mounting logic.
    *   **Iconography**: Uses `lucide-react` for responsive, scalable vectors.

---

## 3. Data Flow and Storage Mechanisms

SecuraCore operates as a **stateless, client-only application**. 

### 3.1 Volatile In-Memory Storage
It **does not employ a persistent backend database** (such as PostgreSQL, MongoDB) or browser-level storage (like `localStorage` or `sessionStorage`).
All data generated during the user session is stored in the runtime memory of the browser using React's `useState`. **Refreshing the browser window will irreversibly wipe all session states, audit logs, and signatures.**

### 3.2 Mock Database (User Directory)
Authentication checks run against a hardcoded JavaScript object (`MOCK_USERS`) located in the root of `App.jsx`:
```javascript
const MOCK_USERS = {
  admin: { id: 1, username: 'admin', password: '123', role: 'ADMIN', name: 'System Administrator' },
  user: { id: 2, username: 'johndoe', password: '123', role: 'USER', name: 'John Doe' },
  guest: { id: 3, username: 'guest', password: '123', role: 'GUEST', name: 'Visitor' }
};
```

---

## 4. Core Security Implementations

The application technically implements its security pillars using the following logic flows:

### 4.1 Authentication (Identity Verification)
**Objective**: Verify the identity of the entity requesting access to the system.

**Implementation**:
1.  The `LoginForm` component captures `username` and `password` input.
2.  Upon submission, the `handleLogin` function queries the `MOCK_USERS` object.
3.  If a precise match is found, the system populates the `user` state variable, effectively granting a session and routing the user to the Main Dashboard.
4.  If no match is found, an error state is triggered.
5.  **Audit Hook:** Both successful and failed login requests trigger the central logging function (`addLog`), capturing the attempt parameters.

### 4.2 Access Control (Role-Based Authorization)
**Objective**: Ensure that an authenticated identity can only access resources permitted by their assigned privileges.

**Implementation**:
1.  The `AccessControl` component maps out system resources (e.g., Core Infrastructure, User Database), assigning each a minimum clearance level (`required` prop).
2.  Roles are evaluated using a strict array index hierarchy:
    ```javascript
    const roles = ['GUEST', 'USER', 'ADMIN'];
    return roles.indexOf(user.role) >= roles.indexOf(required);
    ```
3.  Because `ADMIN` sits at index 2, it easily meets the condition for `USER` (index 1) checks (i.e., `2 >= 1`).
4.  **Audit Hook:** Interaction attempts (like viewing or deleting a resource) run through `handleResourceAction`, pushing either an `ACCESS` granted or `ACCESS_DENIED` event to the system logs based on the index check.

### 4.3 Non-Repudiation (Cryptographic Accountability)
**Objective**: Ensure that a user cannot deny having performed an action (e.g., signing a document).

**Implementation**:
1.  The system simulates digital signatures using a custom pseudo-hashing algorithm (`generateHash`).
2.  When a user signs a document in the `NonRepudiation` component, the system concatenates the message payload with `Date.now()` (to act as a nonce, preventing replay attacks).
3.  It then applies a bitwise mathematical operation across the string to output a deterministic numerical value.
4.  This hash is converted to uppercase hexadecimal and prefixed (e.g., `SIG-A4F7B211`).
5.  The message, hash, verified author identity, and timestamp are rendered continuously on a "Public Ledger" view. If the text were altered, the hash mathematically would not match, proving tampering.

### 4.4 Central Audit Trail Logging
The nervous system of SecuraCore's accountability is the `addLog` function injected at the top level of the component tree.
1.  Any critical state change invokes `addLog(action, content, success)`.
2.  It builds a structured event record containing: timestamp, acting user ID, role, the action invoked, and the success flag.
3.  It generates an immutable, unique hash signature for the log entry itself (`generateHash(user-action-content)`).
4.  The new record is unshifted into the `auditLog` state array (`setAuditLog(prev => [newEntry, ...prev])`).
5.  The `AuditLogs` component systematically maps this array into the UI table, acting as the system's live monitoring suite.
