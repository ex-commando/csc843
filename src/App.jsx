import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  Lock, 
  Key, 
  Fingerprint, 
  ShieldAlert, 
  LogOut, 
  User as UserIcon,
  Trash2,
  Eye,
  Edit3,
  CheckCircle2,
  Clock,
  History,
  Activity,
  UserCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// --- MOCK USERS ---
const MOCK_USERS = {
  admin: { id: 1, username: 'admin', password: '123', role: 'ADMIN', name: 'System Administrator' },
  user: { id: 2, username: 'johndoe', password: '123', role: 'USER', name: 'John Doe' },
  guest: { id: 3, username: 'guest', password: '123', role: 'GUEST', name: 'Visitor' }
};

// --- UTILS ---
const generateHash = (content) => {
  const str = content + Date.now().toString(36);
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return 'SIG-' + Math.abs(hash).toString(16).toUpperCase().padStart(8, '0');
};

export default function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('auth');
  const [auditLog, setAuditLog] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (user && activeTab === 'auth') {
      setActiveTab('access');
    }
  }, [user]);

  const addLog = (action, content, success = true) => {
    const signature = generateHash(`${user?.username}-${action}-${content}`);
    const newEntry = {
      id: Date.now(),
      timestamp: new Date().toLocaleTimeString(),
      user: user?.username || 'ANONYMOUS',
      role: user?.role || 'NONE',
      action,
      content,
      signature,
      success
    };
    setAuditLog(prev => [newEntry, ...prev]);
  };

  const handleLogin = (u, p) => {
    const found = Object.values(MOCK_USERS).find(usr => usr.username === u && usr.password === p);
    if (found) {
      setUser(found);
      setErrorMessage('');
      addLog('AUTH', 'Login Successful');
    } else {
      setErrorMessage('Invalid credentials. Please try again.');
      addLog('AUTH_FAILURE', `Attempt by: ${u || 'anonymous'}`, false);
    }
  };

  const handleLogout = () => {
    addLog('AUTH', 'Logged Out');
    setUser(null);
    setActiveTab('auth');
  };

  return (
    <div className="app-container">
      <header className="text-center">
        <h1 className="heading-xl">SecuraCore</h1>
        <p className="subheading">Modern security management and cryptographic auditing demonstration.</p>

        {user && (
          <nav className="nav-bar">
            <button className={`nav-item ${activeTab === 'access' ? 'active' : ''}`} onClick={() => setActiveTab('access')}>
              Access Control
            </button>
            <button className={`nav-item ${activeTab === 'repudiation' ? 'active' : ''}`} onClick={() => setActiveTab('repudiation')}>
              Signatures
            </button>
            <button className={`nav-item ${activeTab === 'logs' ? 'active' : ''}`} onClick={() => setActiveTab('logs')}>
              Audit Trail
            </button>
            <button className="nav-item text-accent-danger" onClick={handleLogout}>
              Logout
            </button>
          </nav>
        )}
      </header>

      <main>
        <AnimatePresence mode="wait">
          {!user ? (
            <LoginForm key="login" onLogin={handleLogin} error={errorMessage} />
          ) : (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <DashboardHeader user={user} logCount={auditLog.length} />
              
              {activeTab === 'access' && <AccessControl user={user} onAction={addLog} />}
              {activeTab === 'repudiation' && <NonRepudiation user={user} onAction={addLog} />}
              {activeTab === 'logs' && <AuditLogs logs={auditLog} />}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-24 text-center pb-12">
        <p className="text-text-muted text-xs opacity-50">© 2026 SECURACORE LABS // INTEGRITY & PRIVACY FIRST</p>
        <p className="text-text-muted text-xs opacity-50 mt-1">Developed by 251230034 (Francis Adegbe, Nile University of Nigeria)</p>
      </footer>
    </div>
  );
}

// --- SUBCOMPONENTS ---

function DashboardHeader({ user, logCount }) {
  return (
    <div className="card-grid">
      <div className="stat-card">
        <p className="text-text-muted text-[10px] font-bold uppercase tracking-widest mb-2">Active User</p>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-accent-primary/10 text-accent-primary rounded-lg">
            <UserCheck size={20} />
          </div>
          <div>
            <p className="font-bold">{user.name}</p>
            <span className={`badge-clean badge-${user.role.toLowerCase()} text-[10px]`}>{user.role}</span>
          </div>
        </div>
      </div>
      <div className="stat-card">
        <p className="text-text-muted text-[10px] font-bold uppercase tracking-widest mb-2">Audit Status</p>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-accent-secondary/10 text-accent-secondary rounded-lg">
            <Activity size={20} />
          </div>
          <div>
            <p className="font-bold">{logCount} Events</p>
            <p className="text-[10px] text-accent-success font-bold">MONITORING ACTIVE</p>
          </div>
        </div>
      </div>
      <div className="stat-card">
        <p className="text-text-muted text-[10px] font-bold uppercase tracking-widest mb-2">System Integrity</p>
        <div className="flex items-center gap-3">
          <div className="p-2 bg-accent-success/10 text-accent-success rounded-lg">
            <Shield size={20} />
          </div>
          <div>
            <p className="font-bold">Optimal</p>
            <p className="text-[10px] text-text-muted">VERSION 4.2.0</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function LoginForm({ onLogin, error }) {
  const [u, setU] = useState('');
  const [p, setP] = useState('');

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      className="max-w-md mx-auto glass-card"
    >
      <div className="text-center mb-10">
        <div className="w-16 h-16 bg-accent-primary/10 text-accent-primary rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Key size={32} />
        </div>
        <h2 className="text-2xl font-bold">Welcome Back</h2>
        <p className="text-text-muted text-sm mt-1">Please authenticate to continue.</p>
      </div>

      <div className="space-y-6">
        <div>
          <label className="text-sm font-bold text-text-muted mb-2 block ml-1">Username</label>
          <input 
            type="text" 
            className="input-modern" 
            placeholder="e.g. admin"
            value={u} 
            onChange={e => setU(e.target.value)}
          />
        </div>
        <div>
          <label className="text-sm font-bold text-text-muted mb-2 block ml-1">Password</label>
          <input 
            type="password" 
            className="input-modern" 
            placeholder="••••••••"
            value={p} 
            onChange={(e) => setP(e.target.value)}
          />
        </div>
        
        {error && (
          <motion.div 
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="p-4 bg-accent-danger/10 border border-accent-danger/20 rounded-xl text-accent-danger text-sm flex items-center gap-2"
          >
            <ShieldAlert size={16} /> {error}
          </motion.div>
        )}
        
        <button className="btn-primary mt-4" onClick={() => onLogin(u, p)}>
          Authenticate
        </button>

        <div className="pt-8 border-t border-white/5 space-y-2 mt-4">
          <p className="text-[10px] font-black text-text-muted uppercase tracking-widest text-center">Reference Credentials</p>
          <div className="flex justify-between text-[10px] text-text-muted bg-white/5 p-3 rounded-xl italic">
             <span>admin / 123</span>
             <span>johndoe / 123</span>
             <span>guest / 123</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function AccessControl({ user, onAction }) {
  const resources = [
    { id: 1, name: 'Core Infrastructure', desc: 'Main system configuration and hardware management.', required: 'ADMIN', icon: Lock },
    { id: 2, name: 'User Database', desc: 'Secure repository of user profiles and preferences.', required: 'USER', icon: UserIcon },
    { id: 3, name: 'Knowledge Base', desc: 'Publicly accessible documentation and guides.', required: 'GUEST', icon: Eye },
  ];

  const canAccess = (required) => {
    const roles = ['GUEST', 'USER', 'ADMIN'];
    return roles.indexOf(user.role) >= roles.indexOf(required);
  };

  const handleResourceAction = (res, action) => {
    if (canAccess(res.required)) {
      onAction('ACCESS', `${action}: ${res.name}`, true);
      alert(`Access Granted: ${action} successful.`);
    } else {
      onAction('ACCESS_DENIED', `${action}: ${res.name}`, false);
      alert(`Access Prevented: High priority clearance required (${res.required}).`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-2xl font-bold">Access Matrix</h2>
          <p className="text-text-muted">Role-based authorization for protected assets.</p>
        </div>
      </div>

      <div className="grid gap-6">
        {resources.map((res) => (
          <div key={res.id} className="glass-card flex flex-col md:flex-row items-center gap-6 p-6">
            <div className="p-4 bg-white/5 rounded-2xl text-accent-primary">
              <res.icon size={28} />
            </div>
            
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-col md:flex-row items-center gap-3 mb-1">
                <h3 className="text-lg font-bold">{res.name}</h3>
                <span className={`badge-clean badge-${res.required.toLowerCase()}`}>{res.required}+</span>
              </div>
              <p className="text-sm text-text-muted">{res.desc}</p>
            </div>

            <div className="flex gap-2 w-full md:w-auto">
              <button className="btn-primary !bg-white/5 !text-text-main hover:!bg-white/10 !w-auto !px-6" onClick={() => handleResourceAction(res, 'VIEW')}>
                Open
              </button>
              <button 
                className="btn-primary !bg-accent-danger/10 !text-accent-danger hover:!bg-accent-danger/20 !w-auto !px-4"
                onClick={() => handleResourceAction(res, 'WIPE')}
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function NonRepudiation({ user, onAction }) {
  const [message, setMessage] = useState('');
  const [signatures, setSignatures] = useState([]);

  const handleSign = () => {
    if (!message.trim()) return;
    const sig = generateHash(message);
    setSignatures([{ id: Date.now(), text: message, sig, time: new Date().toLocaleTimeString() }, ...signatures]);
    onAction('SIGN', `Signature: ${sig}`);
    setMessage('');
  };

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_1.5fr]">
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Sign Document</h2>
        <div className="glass-card p-6">
          <textarea 
            className="input-modern min-h-[200px] mb-4 bg-black/20"
            placeholder="Type your official statement..."
            value={message}
            onChange={e => setMessage(e.target.value)}
          />
          <button className="btn-primary" onClick={handleSign}>
            <Fingerprint size={18} /> Apply Signature
          </button>
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Public Ledger</h2>
        <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
          {signatures.length === 0 ? (
            <div className="glass-card flex-center p-12 text-text-muted italic opacity-50 border-dashed">
              No signed records found in current session.
            </div>
          ) : (
            signatures.map(s => (
              <motion.div 
                key={s.id} 
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                className="glass-card p-5 !rounded-2xl border-l-4 border-l-accent-primary"
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-bold text-accent-primary">{s.time}</span>
                  <span className="text-[10px] font-mono opacity-50">{s.sig}</span>
                </div>
                <p className="text-sm mb-4">"{s.text}"</p>
                <div className="flex items-center gap-2 text-[10px] font-bold text-accent-success uppercase tracking-widest">
                  <CheckCircle2 size={12} /> Verified Author: {user.name}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function AuditLogs({ logs }) {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Audit Trail</h2>
      <div className="table-container">
        <table className="audit-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Action</th>
              <th>Outcome</th>
              <th>Identity Hash</th>
            </tr>
          </thead>
          <tbody>
            {logs.map(log => (
              <tr key={log.id}>
                <td className="text-xs text-text-muted">{log.timestamp}</td>
                <td>
                  <div className="font-bold">{log.action}</div>
                  <div className="text-[10px] text-text-muted uppercase">{log.content}</div>
                </td>
                <td>
                  {log.success ? (
                    <span className="text-accent-success font-bold text-xs flex items-center gap-1">
                      <CheckCircle2 size={12} /> SUCCESS
                    </span>
                  ) : (
                    <span className="text-accent-danger font-bold text-xs flex items-center gap-1">
                      <ShieldAlert size={12} /> FAILED
                    </span>
                  )}
                </td>
                <td className="font-mono text-[10px] text-accent-primary">{log.signature}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {logs.length === 0 && (
          <div className="p-20 text-center text-text-muted italic">
            No system events recorded.
          </div>
        )}
      </div>
    </div>
  );
}
