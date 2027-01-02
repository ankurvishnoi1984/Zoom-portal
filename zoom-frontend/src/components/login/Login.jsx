import { useContext, useState } from 'react';

// import '../../../assets/css/style.css'
// import '../../../assets/css/bootstrap/css/bootstrap.min.css'
import api from '../../utils/api';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useNavigate } from 'react-router-dom';
import { LoginContext } from '../../context/LoginContext';
import { FiUser, FiLock, FiEye, FiEyeOff, FiVideo, FiMapPin, FiImage, FiArrowRight } from 'react-icons/fi';

const Login = () => {
  const [username, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate()

  const { handelSetClientId, handelSetDeptId } = useContext(LoginContext)

  const handleLogin = async(e) => {
    e?.preventDefault();
    if (submitting) return;
    // Handle login logic here
    if(!String(username).trim() || !String(password).trim()){
      toast.error("Please Provide Username or Password");
      return;
    }
       
    setSubmitting(true);
    try {
       const res = await api.post(`/auth/login`,{username,password});
        
       if(res?.data?.errorCode == "1"){
        
        console.log("inside handelLogin",res)
       
        handelSetClientId(null)
        handelSetDeptId(null)
        sessionStorage.setItem('token',res?.data?.responseData?.token)
        sessionStorage.setItem('IsAdminLoggedIn',true)
        sessionStorage.setItem('userId',res?.data?.responseData?.userId)
        sessionStorage.setItem('roleId',res?.data?.responseData?.roleCode)

         navigate('/dashboard')
         //toast.success("Login Successful")
       }else{
        console.log("dfsdfsdfsdf",res?.data?.errorDetail)
        toast.error(`${res?.data?.errorDetail}`)
       }
    } catch (error) {
      console.error(error)
      toast.error(error?.response?.data?.errorDetail || 'Unable to sign in. Please try again.')
    } finally {
      setSubmitting(false);
    }

    //console.log('Logging in with:', userId, password);
  };

  return (
    <div className="nc-login">
      <section className="nc-login-hero">
        <span className="nc-orb nc-orb-1" />
        <span className="nc-orb nc-orb-2" />
        <span className="nc-orb nc-orb-3" />
        <img src="/images/Logo.png" alt="Netcast Service" className="nc-login-logo nc-rise" />
        <div>
          <h1 className="nc-rise" style={{ '--d': '80ms' }}>Plan every meeting in one place.</h1>
          <p className="nc-rise" style={{ '--d': '160ms' }}>
            Schedule virtual and physical events, manage speakers, and share invitations with your audience.
          </p>
          <ul className="nc-login-features nc-rise" style={{ '--d': '240ms' }}>
            <li><FiVideo /> Virtual meetings</li>
            <li><FiMapPin /> Physical events</li>
            <li><FiImage /> Custom posters</li>
          </ul>
        </div>
        <div className="nc-login-foot">Netcast Meeting Portal</div>
      </section>

      <section className="nc-login-panel">
        <form className="nc-login-form nc-rise" style={{ '--d': '120ms' }} onSubmit={handleLogin} noValidate>
          <img src="/images/Logo.png" alt="Netcast Service" className="nc-login-logo-mobile" />
          <h2>Welcome back</h2>
          <p>Sign in to continue to your meeting dashboard.</p>

          <div className="nc-field">
            <label htmlFor="login-user">User ID <span className="nc-req">*</span></label>
            <div className="nc-field-box">
              <span className="nc-field-icon"><FiUser /></span>
              <input
                id="login-user"
                type="email"
                autoComplete="username"
                placeholder="Enter your user ID"
                value={username}
                onChange={(e) => setUserId(e.target.value)}
                className="nc-input"
              />
            </div>
          </div>

          <div className="nc-field">
            <label htmlFor="login-pass">Password <span className="nc-req">*</span></label>
            <div className="nc-field-box">
              <span className="nc-field-icon"><FiLock /></span>
              <input
                id="login-pass"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="nc-input"
              />
              <button
                type="button"
                className="nc-eye"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
          </div>

          <button type="submit" className="nc-btn nc-btn-primary" disabled={submitting}>
            {submitting ? <><span className="nc-spinner" /> Signing in...</> : <>Log In <FiArrowRight /></>}
          </button>
        </form>
      </section>
    </div>
  );
};

export default Login;
