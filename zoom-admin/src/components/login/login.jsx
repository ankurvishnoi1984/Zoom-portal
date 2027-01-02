import { useState } from "react";
import api from "../constant/api";
import { useNavigate } from "react-router-dom";

const Login = () => {

    const [username,setUserName] = useState("");
    const [password,setPassWord] = useState("");
    const [error, setError] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const navigate = useNavigate();
    const handelSubmit = async(e)=>{
      e.preventDefault();
      if (submitting) return;
      setError("");
      if (!String(username).trim() || !String(password).trim()) {
        setError("Please enter username and password");
        return;
      }
      setSubmitting(true);
      //console.log(username,password)
      try {
        const res = await api.post(`/admin/login`,{username,password});
        console.log("login res",res);
        if(res.data.errorCode === "1"){
            const userId  = res.data.responseData.userId;
            const clientId  = res.data.responseData.clientCode;
            const roleId  = res.data.responseData.roleCode;
            const departmentId  = res.data.responseData.departmentCode;

            sessionStorage.setItem("token", res.data.responseData.token);
            sessionStorage.setItem("IsAdminLoggedIn","true");
            sessionStorage.setItem('userId',userId);
            sessionStorage.setItem('clientId',clientId);
            sessionStorage.setItem('roleId', roleId);
            sessionStorage.setItem('departmentId', departmentId);
            navigate("/dashboard")
        }else{
            //console.log("details",res.response.data.details)
            setError("Invalid Credential");
        }
        
      } catch (error) {
        setError("Invalid Credential");
      } finally {
        setSubmitting(false);
      }
    }

  return (
    <div className="nc-login">
      <section className="nc-login-hero">
        <span className="nc-orb nc-orb-1" />
        <span className="nc-orb nc-orb-2" />
        <span className="nc-orb nc-orb-3" />
        <img src="/images/Logo.png" alt="Netcast Service" className="nc-login-logo nc-rise" />
        <div>
          <h1 className="nc-rise" style={{ '--d': '80ms' }}>See every meeting at a glance.</h1>
          <p className="nc-rise" style={{ '--d': '160ms' }}>
            Monitor meeting activity, export reports, and manage clients and departments from one dashboard.
          </p>
          <ul className="nc-login-features nc-rise" style={{ '--d': '240ms' }}>
            <li><i className="fas fa-chart-line" /> Live insights</li>
            <li><i className="fas fa-file-excel" /> Excel reports</li>
            <li><i className="fas fa-users" /> Client management</li>
          </ul>
        </div>
        <div className="nc-login-foot">Netcast Meeting Portal Admin</div>
      </section>

      <section className="nc-login-panel">
        <form className="nc-login-form nc-rise" style={{ '--d': '120ms' }} onSubmit={handelSubmit}>
          <img src="/images/Logo.png" alt="Netcast Service" className="nc-login-logo-mobile" />
          <h2>Admin sign in</h2>
          <p>Use your administrator credentials to continue.</p>

          <div className="nc-field">
            <label htmlFor="exampleInputEmail">Username <span className="nc-req">*</span></label>
            <div className="nc-field-box">
              <span className="nc-field-icon"><i className="fas fa-user" /></span>
              <input
                type="text"
                className="nc-input"
                id="exampleInputEmail"
                autoComplete="username"
                placeholder="Username"
                value={username}
                onChange={(e) => setUserName(e.target.value)}
              />
            </div>
          </div>

          <div className="nc-field">
            <label htmlFor="exampleInputPassword">Password <span className="nc-req">*</span></label>
            <div className="nc-field-box">
              <span className="nc-field-icon"><i className="fas fa-lock" /></span>
              <input
                type={showPassword ? "text" : "password"}
                className="nc-input"
                id="exampleInputPassword"
                autoComplete="current-password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassWord(e.target.value)}
              />
              <button
                type="button"
                className="nc-eye"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <i className={showPassword ? "fas fa-eye-slash" : "fas fa-eye"} />
              </button>
            </div>
          </div>

          {error && <div className="nc-login-error" role="alert">{error}</div>}

          <button type="submit" className="nc-btn nc-btn-primary" disabled={submitting}>
            {submitting ? <><span className="nc-spinner" /> Signing in...</> : <>Login <i className="fas fa-arrow-right" /></>}
          </button>
        </form>
      </section>
    </div>
  );
};

export default Login;
