# SecuraCore | Security Concepts Demonstration

SecuraCore is a high-fidelity React application designed to demonstrate three fundamental pillars of computer and information security: **Authentication**, **Access Control**, and **Non-Repudiation**.

##  Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```
2. **Run Development Server**:
   ```bash
   npm run dev
   ```
3. **Login Credentials**:
   - **Admin**: `admin` / `123`
   - **Standard User**: `johndoe` / `123`
   - **Guest**: `guest` / `123`

---

##  Core Security Concepts

### 1. Authentication (Identity)
Authentication is the process of verifying who a user is. 
- **In this App**: The login screen simulates identity verification. Only recognized users in the mock database can access the dashboard. 
- **Security Logic**: Every successful or failed login attempt is cryptographically hashed and logged to the central audit trail, ensuring that we know exactly who tried to enter the system and when.

### 2. Access Control (Authorization)
Access control ensures that authenticated users can only perform actions or view data that they are explicitly permitted to see based on their role.
- **In this App**:
  - **ADMIN**: Has full CRUD (Create, Read, Update, Delete) permissions on all system core resources.
  - **USER**: Can view financial records and documentation but cannot modify core system configurations.
  - **GUEST**: Can only view public documentation.
- **Security Logic**: The "Access Control Matrix" checks the user's role against the resource requirements before allowing an action. Denied attempts are logged as security events.

### 3. Non-Repudiation (Accountability)
Non-repudiation ensures that a user cannot deny having performed an action. This is typically achieved through digital signatures and immutable logs.
- **In this App**:
  - The **Non-Repudiation Ledger** allows users to "sign" documents.
  - Each signature is a unique SHA-like hash (`SIG_XXXXXXXX`) generated from the message content, the user's ID, and the timestamp.
  - **Security Logic**: Once a document is "signed," it appears in the public ledger with its unique proof. Because the hash is dependent on the content, if the message were altered, the signature would no longer match, proving tampering.

---

##  Tech Stack
- **Frontend**: React.js (Vite)
- **Styling**: Vanilla CSS with Glassmorphism & High-Contrast Dark Mode.
- **Animations**: Framer Motion for smooth state transitions.
- **Icons**: Lucide-React for professional security imagery.

##  Security Score Logic
The dashboard features a "Security Score." In a production environment, this would be determined by:
1. Frequency of unauthorized access attempts.
2. Integrity check of the audit logs.
3. Patch level of the underlying systems.

---
*Created by Francis Adegbe 251230034 (M.sc Computer science, Nile University of Nigeria) for Education & Security Awareness.*
