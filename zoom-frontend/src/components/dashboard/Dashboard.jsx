import { useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../utils/api";
import { toast } from "react-toastify";
import { FiCalendar, FiClock, FiCheckCircle, FiSearch, FiDownload, FiVideo, FiMapPin, FiPlus, FiEye, FiEdit2, FiTrash2, FiInbox, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import ConfirmationPopup from "../popup/Popup";
import { LoginContext } from "../../context/LoginContext";

const PAGE_SIZE = 20;

const CountUp = ({ value }) => {
  const [shown, setShown] = useState(0);
  const fromRef = useRef(0);

  useEffect(() => {
    const from = fromRef.current;
    const to = Number(value) || 0;
    if (from === to || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      fromRef.current = to;
      setShown(to);
      return;
    }
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 700);
      const next = Math.round(from + (to - from) * (1 - Math.pow(1 - t, 3)));
      fromRef.current = next;
      setShown(next);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return shown.toLocaleString();
};

const Dashboard = () => {
  const [currentTab, setCurrentTab] = useState(1);

  const [allphysicalMeeting, setAllPhysicalMeeting] = useState([]);
  const [allvirtualMeeting, setAllVirtualMeeting] = useState([]);

  const [totalPhysicalMeet, setTotalPhysicalMeet] = useState({});
  const [totalVirtualMeet, setTotalVirtualMeet] = useState({});

  const [upcomingPhysicalMeet, setUpcomingPhysicalMeet] = useState({});
  const [upcomingVirtualMeet, setUpcomingVirtualMeet] = useState({});

  const [completePhysicalMeet, setCompletePhysicalMeet] = useState({});
  const [completeVirtualMeet, setCompleteVirtualMeet] = useState({});

  const [virtualPage, setVirtualPage] = useState(1);
  const [physicalPage, setPhysicalPage] = useState(1);
  const [virtualPagination, setVirtualPagination] = useState({ page: 1, totalPages: 1, totalCount: 0 });
  const [physicalPagination, setPhysicalPagination] = useState({ page: 1, totalPages: 1, totalCount: 0 });

  const [meetingState, setMeetingState] = useState("upcoming")
  const [meetingState1, setMeetingState1] = useState("upcoming")
  const [sdate, setSDate]= useState('');
  const [edate, setEDate] = useState('')
  const [searchName, setSearchName] = useState("")
  const [searchName1, setSearchName1] = useState("")


  const [laoder,setLoader] = useState(false)
  const [virtualBusy, setVirtualBusy] = useState(true)
  const [physicalBusy, setPhysicalBusy] = useState(true)
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showConfirmation1, setShowConfirmation1] = useState(false);

  const [meetingId, setPhysicalMeetingId] = useState(null);
  const [vmeetingId, setVirtualMeetingId] = useState(null);
  const [wccode, setWccode] = useState(null);
  const [accountId, setAccountId] = useState(null);

  //const {userId} = useContext(LoginContext);

  const userId = sessionStorage.getItem('userId');
  const roleId = sessionStorage.getItem('roleId');
  // for meeting count 
  
  console.log("userid", userId)
  async function getTotalPhysical(){
    try {
      const res = await api.post(`/physicalMeeting/getTotalMeet`,{sdate,edate,roleId});
      if(res.data.errorCode==="1"){
        setTotalPhysicalMeet(res.data.data[0])
      }
    } catch (error) {
      console.log(error)
    }
  }

  async function getTotalVirtual(){
    try {
      const res = await api.post(`/virtualMeet/getTotalMeet`,{sdate,edate,roleId});
      if(res.data.errorCode==="1"){
        setTotalVirtualMeet(res.data.data[0])
      }
      //setLoader(false)
    } catch (error) {
      console.log(error)
      //setLoader(false)
    }
  }

  async function getUpcomingPhysical(){
    try {
      const res = await api.post(`/physicalMeeting/getTotalUpcoming`,{sdate,edate,roleId});
      if(res.data.errorCode==="1"){
        setUpcomingPhysicalMeet(res.data.data[0])
      }
    } catch (error) {
      console.log(error)
    }
  }
  
  async function getUpcomingVirtual(){
    try {
      const res = await api.post(`/virtualMeet/getTotalUpcoming`,{sdate,edate,roleId});
      if(res.data.errorCode==="1"){
        setUpcomingVirtualMeet(res.data.data[0])
      }
    } catch (error) {
      console.log(error)
    }
  }
  

  async function getCompletePhysical(){
    try {
      const res = await api.post(`/physicalMeeting/getTotalCompleted`,{sdate,edate,roleId});
      if(res.data.errorCode==="1"){
        setCompletePhysicalMeet(res.data.data[0])
      }
    } catch (error) {
      console.log(error)
    }
  }

  async function getCompleteVirtual(){
    try {
      const res = await api.post(`/virtualMeet/getTotalCompleted`,{sdate,edate,roleId});
      if(res.data.errorCode==="1"){
        setCompleteVirtualMeet(res.data.data[0])
      }
    } catch (error) {
      console.log(error)
    }
  }


  useEffect(()=>{
     getTotalPhysical();
     getTotalVirtual();
     getUpcomingPhysical();
     getUpcomingVirtual();
     getCompletePhysical();
     getCompleteVirtual();
  },[])

 


  const handelTabChange = (value) => {
    setCurrentTab(value);
  };


  const getAllPhysicalMeeting = async (page = physicalPage) => {
    try {
      setPhysicalBusy(true)
      const res = await api.post(`/physicalMeeting/getMeetingWithStatus`, {
        mtype: meetingState1,
        searchName: searchName1,
        userId,
        roleId,
        sdate,
        edate,
        page,
        limit: PAGE_SIZE,
      });

      if(res.data.errorCode == "1"){
        setAllPhysicalMeeting(res.data.data);
        if (res.data.pagination) setPhysicalPagination(res.data.pagination);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setPhysicalBusy(false)
    }
  };


  const getAllVirtualMeeting = async (page = virtualPage) => {
    try {
      setVirtualBusy(true)
      const res = await api.post(`/virtualMeet/getMeetingWithStatus`, {
        mtype: meetingState,
        searchName,
        roleId,
        userId,
        sdate,
        edate,
        page,
        limit: PAGE_SIZE,
      });

      if(res.data.errorCode=="1"){
        setAllVirtualMeeting(res.data.data);
        if (res.data.pagination) setVirtualPagination(res.data.pagination);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setVirtualBusy(false)
    }
  };

  const phandelMeetingDelete = async (id) => {
    setPhysicalMeetingId(id);
    setShowConfirmation(true);
    
  };

  const handleConfirm = async () => {
    const id = meetingId;
    try {
      setShowConfirmation(false);
      setLoader(true)
      console.log("inside delete", meetingId)
      const res = await api.patch(
            `/physicalMeeting/deleteMeeting/${id}`
          );
          if(res.data.errorCode=="1"){
            toast.success("Physical Meeting Deleted")
           }
          getAllPhysicalMeeting();
          setLoader(false)
    } catch (error) {
      console.log(error);
      setLoader(false)
    } 
  };

  const handleCancel = () => {
    setShowConfirmation(false);
  };

  const handleCancel1 = () => {
    setShowConfirmation1(false);
  };


  const handelVirtualMeetDelete = async(id,WcCode,hostId)=>{
    setAccountId(hostId);
    setWccode(WcCode);
    setVirtualMeetingId(id)
    setShowConfirmation1(true)
    
  }

  const handleConfirm1 = async () => {
    try {
      setShowConfirmation1(false);
      setLoader(true)
       const res = await api.post(
        `/virtualMeet/deleteMeeting`,{hostId:accountId,mid:vmeetingId,wcid: wccode});
      if(res.data.errorCode=="1"){
        toast.success("Virtual Meeting Deleted")
       }
      getAllVirtualMeeting();
          setLoader(false)
    } catch (error) {
      console.log(error);
      setLoader(false)
    } 
  }
  const handelOptionChange = (e)=>{
    setVirtualPage(1)
    setMeetingState(e.target.value)
  }

  const handelOptionChange1 = (e)=>{
    setPhysicalPage(1)
    setMeetingState1(e.target.value)
  }
  
  const handelSearchByDate = async ()=>{
    setLoader(true)
    setVirtualPage(1)
    setPhysicalPage(1)
    await Promise.all([
      getTotalPhysical(),
      getTotalVirtual(),
      getUpcomingPhysical(),
      getUpcomingVirtual(),
      getCompletePhysical(),
      getCompleteVirtual(),
      getAllVirtualMeeting(1),
      getAllPhysicalMeeting(1),
    ]);
    setLoader(false)
  }
 
  useEffect(()=>{
    getAllVirtualMeeting(virtualPage);
  },[meetingState, virtualPage])

  useEffect(()=>{
    getAllPhysicalMeeting(physicalPage);
  },[meetingState1, physicalPage])

  useEffect(()=>{
    let timer = setTimeout(()=>{
      if (virtualPage !== 1) setVirtualPage(1);
      else getAllVirtualMeeting(1);
    }, 500)
    return () => clearTimeout(timer)
  },[searchName])

  useEffect(()=>{
    let timer = setTimeout(()=>{
      if (physicalPage !== 1) setPhysicalPage(1);
      else getAllPhysicalMeeting(1);
    }, 500)
    return () => clearTimeout(timer)
  },[searchName1])

  const handelPhysicalMeetDownload = async ()=>{
    try {
      setLoader(true);
      const [res, XLSX] = await Promise.all([
        api.post(`/physicalMeeting/getMeetingData`, { sdate, edate, roleId, userId }),
        import('xlsx/xlsx.mjs'),
      ]);
      const rows = res.data?.data || [];
      const headers = [
        'Meeting Id',
        'Meeting Title',
        'Meeting Start Date',
        'Meeting Start Time',
        'Meeting Location',
        'Speaker Name',
        'Speaker Designation',
        'Coordinator Name',
        'Coordinator Mobile',
      ];
      const mappedData = rows.map(item => ({
        'Meeting Id' : item.WcCode,
        'Meeting Title' :item.Title,
        'Meeting Start Date' : item.EventStartDate,
        'Meeting Start Time' : item.EventStartTime,
        'Meeting Location': item.EventLocation,
        'Speaker Name':item.SpkName,
        'Speaker Designation':item.SpkDesignation,
        'Coordinator Name' : item.Name,
        'Coordinator Mobile' : item.Mobile
      }));
      const ws = XLSX.utils.json_to_sheet(mappedData, { header: headers });
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Data');
      XLSX.writeFile(wb, 'PhysicalMeetingData.xlsx');
    } catch (error) {
      console.log(error);
      toast.error('Failed to download report');
    } finally {
      setLoader(false);
    }
  }

  const handelVirtulMeetDownload = async ()=>{
    try {
      setLoader(true);
      const [res, XLSX] = await Promise.all([
        api.post(`/virtualMeet/getMeetingData`, { sdate, edate, roleId, userId }),
        import('xlsx/xlsx.mjs'),
      ]);
      const rows = res.data?.data || [];
      const headers = [
        'Meeting Id',
        'Meeting Title',
        'Meeting Start Date',
        'Meeting Start Time',
        'Speaker Name',
        'Speaker Designation',
        'Coordinator Name',
        'Coordinator Mobile',
      ];
      const mappedData = rows.map(item => ({
        'Meeting Id' : item.WcCode,
        'Meeting Title' :item.Title,
        'Meeting Start Date' : item.EventStartDate,
        'Meeting Start Time' : item.EventStartTime,
        'Speaker Name':item.SpkName,
        'Speaker Designation':item.SpkDesignation,
        'Coordinator Name' : item.Name,
        'Coordinator Mobile' : item.Mobile
      }));
      const ws = XLSX.utils.json_to_sheet(mappedData, { header: headers });
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Data');
      XLSX.writeFile(wb, 'VirtualMeetingData.xlsx');
    } catch (error) {
      console.log(error);
      toast.error('Failed to download report');
    } finally {
      setLoader(false);
    }
  }

   // for role code 

   const { clientId, deptId, handelSetClientId, handelSetDeptId } = useContext(LoginContext)
   const [client, setClient] = useState([]);
   const [clientValue, setClientValue] = useState(clientId || '');
   const [clientAdmin, setClientAdmin] = useState([])
   const [department, setDepartment] = useState([])
   const [departmentValue, setDepartmentValue] = useState(deptId || '')

   const getClient = async () => {
    try {
      if (roleId === "101") {
        const res = await api.get(`/auth/getClient`);
        if (res?.data?.errorCode === "1") {
          setClient(res?.data?.data || []);
        } else {
          alert("server error");
        }
      } else {
        const res = await api.post(`/auth/getClientAdmin`, { userId });
        if (res?.data?.errorCode === "1") {
          const rows = res?.data?.data || [];
          setClient(rows);
          setClientAdmin(rows);
          if (rows[0]?.client_code && !clientId) {
            handelSetClientId(rows[0].client_code);
            setClientValue(String(rows[0].client_code));
          }
        } else {
          alert("server error");
        }
      }
    } catch (error) {
      console.log(error);
    }
   };

   useEffect(() => {
    getClient();
   }, []);

   const getDepartment = async () => {
    const targetClientId = roleId === "101" ? clientValue : (clientAdmin[0]?.client_code || clientId);
    if (!targetClientId) {
      setDepartment([]);
      return;
    }

    try {
      const res = await api.post(`/auth/getDepartment`, { clientId: targetClientId });
      if (res?.data?.errorCode === "1") {
        const depts = res?.data?.data || [];
        setDepartment(depts);
        const hasCurrent = depts.some((d) => String(d.DeptId) === String(departmentValue || deptId));
        if (!hasCurrent) {
          if (depts.length === 1 || (roleId !== "101" && depts.length > 0)) {
            setDepartmentValue(String(depts[0].DeptId));
            handelSetDeptId(depts[0].DeptId);
          } else {
            setDepartmentValue('');
            handelSetDeptId(null);
          }
        }
      } else {
        alert("server error");
      }
    } catch (error) {
      console.log(error);
    }
   };

   useEffect(() => {
    getDepartment();
   }, [clientValue, clientAdmin]);

  const isVirtual = currentTab === 1;
  const meetings = (isVirtual ? allvirtualMeeting : allphysicalMeeting) || [];
  const pagination = isVirtual ? virtualPagination : physicalPagination;
  const page = isVirtual ? virtualPage : physicalPage;
  const setPage = isVirtual ? setVirtualPage : setPhysicalPage;
  const status = isVirtual ? meetingState : meetingState1;
  const search = isVirtual ? searchName : searchName1;
  const listBusy = isVirtual ? virtualBusy : physicalBusy;

  const stats = [
    {
      label: "Total Meetings",
      tone: "",
      icon: <FiCalendar />,
      virtual: totalVirtualMeet.totalMeeting || 0,
      physical: totalPhysicalMeet.totalMeeting || 0,
    },
    {
      label: "Upcoming Meetings",
      tone: "amber",
      icon: <FiClock />,
      virtual: upcomingVirtualMeet.totalUpcomingMeeting || 0,
      physical: upcomingPhysicalMeet.totalUpcomingMeeting || 0,
      status: "upcoming",
    },
    {
      label: "Completed Meetings",
      tone: "green",
      icon: <FiCheckCircle />,
      virtual: completeVirtualMeet.totalCompletedMeeting || 0,
      physical: completePhysicalMeet.totalCompletedMeeting || 0,
      status: "previous",
    },
  ];

  const showSplit = (tab, nextStatus) => {
    handelTabChange(tab);
    if (!nextStatus) return;
    const event = { target: { value: nextStatus } };
    if (tab === 1) handelOptionChange(event);
    else handelOptionChange1(event);
  };

  return (
    <div>
      <div className="nc-hero nc-rise">
        <div>
          <h1>Meetings overview</h1>
          <p>Track, schedule and manage your virtual and physical meetings.</p>
        </div>
      </div>

      <div className="nc-stats">
        {stats.map((s, i) => {
          const total = s.virtual + s.physical;
          const share = total ? (s.virtual / total) * 100 : 0;
          return (
            <div key={s.label} className={`nc-card nc-stat nc-rise ${s.tone}`} style={{ "--d": `${60 + i * 80}ms` }}>
              <div className="nc-stat-top">
                <span className="nc-stat-label">{s.label}</span>
                <span className="nc-stat-icon">{s.icon}</span>
              </div>
              <div className="nc-stat-value"><CountUp value={total} /></div>
              <div className="nc-stat-bar" title={`${Math.round(share)}% virtual`}>
                <span style={{ width: `${share}%` }} />
              </div>
              <div className="nc-stat-split">
                <button
                  type="button"
                  className={isVirtual && (!s.status || status === s.status) ? "on" : ""}
                  onClick={() => showSplit(1, s.status)}
                  title="Show virtual meetings"
                >
                  <span className="nc-dot" /> Virtual <b>{s.virtual}</b>
                </button>
                <button
                  type="button"
                  className={!isVirtual && (!s.status || status === s.status) ? "on" : ""}
                  onClick={() => showSplit(2, s.status)}
                  title="Show physical meetings"
                >
                  <span className="nc-dot alt" /> Physical <b>{s.physical}</b>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="nc-card nc-filters nc-rise" style={{ "--d": "280ms" }}>
        {roleId === "101" && (
          <div className="nc-filter">
            <label htmlFor="f-client">Client</label>
            <select
              id="f-client"
              className="nc-input"
              value={clientValue}
              onChange={(e) => {
                setClientValue(e.target.value);
                handelSetClientId(e.target.value);
                setDepartmentValue('');
                handelSetDeptId(null);
              }}
            >
              <option value="">Select client</option>
              {client?.map((e) => (
                <option key={e.ClientCode} value={e.ClientCode}>{e.FullName}</option>
              ))}
            </select>
          </div>
        )}

        <div className="nc-filter">
          <label htmlFor="f-dept">Department</label>
          <select
            id="f-dept"
            className="nc-input"
            value={departmentValue}
            onChange={(e) => {
              setDepartmentValue(e.target.value);
              handelSetDeptId(e.target.value);
            }}
          >
            {roleId === "101" && <option value="">Select department</option>}
            {department?.map((e) => (
              <option key={e.DeptId} value={e.DeptId}>{e.DeptName}</option>
            ))}
          </select>
        </div>

        <div className="nc-filter">
          <label htmlFor="f-from">From Date</label>
          <input id="f-from" type="date" className="nc-input" value={sdate} onChange={(e) => setSDate(e.target.value)} />
        </div>

        <div className="nc-filter">
          <label htmlFor="f-to">To Date</label>
          <input id="f-to" type="date" className="nc-input" value={edate} onChange={(e) => setEDate(e.target.value)} />
        </div>

        <div className="nc-filter-actions">
          <button type="button" className="nc-btn nc-btn-primary" onClick={handelSearchByDate} disabled={laoder}>
            <FiSearch /> Search
          </button>
          <button type="button" className="nc-btn nc-btn-ghost nc-btn-pink" onClick={handelPhysicalMeetDownload} disabled={laoder}>
            <FiDownload /> Physical Report
          </button>
          <button type="button" className="nc-btn nc-btn-ghost nc-btn-teal" onClick={handelVirtulMeetDownload} disabled={laoder}>
            <FiDownload /> Virtual Report
          </button>
        </div>
      </div>

      <div className="nc-card nc-panel nc-rise" style={{ "--d": "360ms" }}>
        <div className="nc-panel-head">
          <h2>Meeting Details</h2>
          <div className="nc-segment" role="tablist" style={{ "--seg": isVirtual ? "0%" : "100%" }}>
            <button type="button" role="tab" aria-selected={isVirtual} className={isVirtual ? "on" : ""} onClick={() => handelTabChange(1)}>
              <FiVideo /> Virtual Meeting
            </button>
            <button type="button" role="tab" aria-selected={!isVirtual} className={!isVirtual ? "on" : ""} onClick={() => handelTabChange(2)}>
              <FiMapPin /> Physical Meeting
            </button>
          </div>
        </div>

        <div key={currentTab} className="nc-rise">
          <div className="nc-toolbar">
            <div className="nc-search">
              <FiSearch />
              <input
                type="search"
                className="nc-input"
                placeholder="Search meetings..."
                aria-label="Search meetings"
                value={search}
                onChange={(e) => (isVirtual ? setSearchName : setSearchName1)(e.target.value)}
              />
            </div>

            <div className="nc-segment" style={{ "--seg": status === "upcoming" ? "0%" : "100%" }}>
              {[["upcoming", "Upcoming"], ["previous", "Completed"]].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={status === value}
                  className={status === value ? "on" : ""}
                  onClick={() => (isVirtual ? handelOptionChange : handelOptionChange1)({ target: { value } })}
                >
                  {label}
                </button>
              ))}
            </div>

            <Link to={isVirtual ? "/virtualMeeting" : "/physicalMeeting"} className="nc-btn nc-btn-primary">
              <FiPlus /> Add Meeting
            </Link>
          </div>

          <div className={`nc-table-wrap${listBusy && meetings.length ? " busy" : ""}`} aria-busy={listBusy}>
            <div className={`nc-progress${listBusy ? " on" : ""}`} />
            <div className="nc-table-scroll">
              <table className="nc-table">
                <thead>
                  <tr>
                    <th>Meeting Details</th>
                    <th>Expire Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {meetings.map((e, i) => (
                    <tr key={e.WcCode} style={{ "--d": `${Math.min(i, 10) * 35}ms` }}>
                      <td>
                        <div className="nc-meet">
                          <span className={`nc-meet-icon${isVirtual ? "" : " physical"}`}>
                            {isVirtual ? <FiVideo /> : <FiMapPin />}
                          </span>
                          <div>
                            <div className="nc-meet-title">{e.Title}</div>
                            <div className="nc-meet-meta">Created: {e.EventStartDateTime}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`nc-pill ${status}`}><FiClock /> {e.EventEndDateTime}</span>
                      </td>
                      <td>
                        <div className="nc-actions">
                          <Link
                            className="nc-act"
                            to={`${isVirtual ? "/meetingDetails1" : "/meetingDetails"}/${e.WcCode}`}
                            title="View"
                            aria-label={`View ${e.Title}`}
                          >
                            <FiEye />
                          </Link>
                          <Link
                            className="nc-act edit"
                            to={`${isVirtual ? "/editVirtualMeeting" : "/editPhysicalMeeting"}/${e.WcCode}`}
                            title="Edit"
                            aria-label={`Edit ${e.Title}`}
                          >
                            <FiEdit2 />
                          </Link>
                          <button
                            type="button"
                            className="nc-act del"
                            title="Delete"
                            aria-label={`Delete ${e.Title}`}
                            onClick={() => isVirtual
                              ? handelVirtualMeetDelete(e.MeetingId, e.WcCode, e.AccountId)
                              : phandelMeetingDelete(e.WcCode)}
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {!meetings.length && (listBusy ? (
              <div>{[0, 1, 2].map((n) => <div key={n} className="nc-skel" />)}</div>
            ) : (
              <div className="nc-empty">
                <span className="nc-empty-icon"><FiInbox /></span>
                <h3>No meetings found</h3>
                <p>{search ? "Try a different search term." : "Meetings in this view will appear here."}</p>
              </div>
            ))}

            {pagination.totalPages > 1 && (
              <div className="nc-pager">
                <span>Page {pagination.page} of {pagination.totalPages} ({pagination.totalCount} meetings)</span>
                <div>
                  <button
                    type="button"
                    className="nc-btn nc-btn-ghost"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <FiChevronLeft /> Previous
                  </button>
                  <button
                    type="button"
                    className="nc-btn nc-btn-ghost"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next <FiChevronRight />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showConfirmation && (
        <ConfirmationPopup
          message="Are you sure you want to Delete Meeting?"
          onConfirm={() => handleConfirm()}
          onCancel={handleCancel}
        />
      )}

      {showConfirmation1 && (
        <ConfirmationPopup
          message="Are you sure you want to Delete Meeting?"
          onConfirm={() => handleConfirm1()}
          onCancel={handleCancel1}
        />
      )}
    </div>
  );
};

export default Dashboard;
