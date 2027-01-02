import React, { useContext, useEffect, useState } from 'react'
import axios from 'axios'

import './PhysicalMeeting.css'
import MeetingSteps from './MeetingSteps'
import { API_URL } from '../../utils/constant'
import { durationOk, filled, mobileOk } from '../../utils/formRules'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import Loader from '../../utils/Loader'
import ConfirmationPopup from '../popup/Popup'
import { LoginContext } from '../../context/LoginContext'

const ModernInput = ({ label, required, ...props }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">
      {label}{required ? <span className="nc-req">*</span> : null}
    </label>
    <input
      {...props}
      className="w-full h-11 px-4 rounded-xl
                 border border-blue-300 bg-white
                 placeholder-gray-400
                 focus:outline-none
                 focus:ring-2 focus:ring-blue-500/40
                 focus:border-blue-500
                 hover:border-blue-400
                 transition-all duration-200"
    />
  </div>
);
const VirtualMeeting = () => {

    const navigate = useNavigate();

    const [loader, setLoader] = useState(false);
    const [currentIndex, setCurrentIndex] = useState(1)

    const [title,setTitle] = useState('');
    const [sdate, setDate] = useState('');
    const [duration,setDuration] = useState('')
    const [cname, setMCoordinatorName] = useState('')
    const [cmobile,setMobileNumber] = useState('')

    const [isPopUpOpen, setIsPopUpOpen] = useState(false);
    const [isEditPopUpOpen, setIsEditPopUpOpen] = useState(false);
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);

    
     // fro poster image 
     //const [clientId,setClientId] = useState(20042);
     //const [depid, setDepId] = useState(34);
     const [posteList, setPosterList] = useState([]);
     const [selectedPoster, setSelectedPoster] = useState('')
     const [posterSelect, setPosterSelect] = useState('')
     const [posterid,setPosterId] = useState(0);


     const { deptId, clientId, handelSetClientId, handelSetDeptId } = useContext(LoginContext)
     const roleId = sessionStorage.getItem("roleId")
     const [clients, setClients] = useState([])
     const [departments, setDepartments] = useState([])

     // for mandatory filed
     const [mandatoryField, setMandatoryField] = useState(null);

     // for host detials
     const [hostUserName, setHostUserName] = useState('');
     const [hostPassword, setHostPassword] = useState('');
     const [allSpeaker, setSpeaker] = useState([]);
     const [showConfirmation, setShowConfirmation] = useState(false);
     const [speakerId, setSpekerId] = useState(null);
     const [speakerImage, setSpeakerImage]= useState("");



     const [image, setImage] = useState('');
     const [name,setName] = useState('');
     const [qualification, setQualification] = useState('');
     const [line1, setLine1] = useState('');
     const [line2, setLine2] = useState('');
     const [line3, setLine3] = useState('');
 
     const [imageName,  setImageName] = useState('')
     const [image1, setImage1] = useState('');
     const [name1,setName1] = useState('');
     const [qualification1, setQualification1] = useState('');
     const [line11, setLine11] = useState('');
     const [line21, setLine21] = useState('');
     const [line31, setLine31] = useState('');
     const [sid, setSid] = useState('')
     
     //const [allSpeaker, setSpeaker] = useState([]);
     const [fkmid, setfkmid] = useState('')
     const [fkwcid, setfkwcid] = useState('')


     // for form data

     const [formData, setFormData] = useState([]);
     const [formDataOptinal, setFormDataOptinal] = useState([])
     const [filterData, setFilterData] = useState([])

     const [selectedCheckboxes, setSelectedCheckboxes] = useState([]);

     const userId = sessionStorage.getItem("userId")
     

    // console.log("mandatory filed",mandatoryField)

     const handleSelectChange = (e) => {
        const selectedIndex = e.target.selectedIndex;
        const selectedOption = e.target.options[selectedIndex];
    
        // Extract the values from the selected option and create an object
        const selectedObject = {
          fcode: +selectedOption.getAttribute('data-fcode'),
          fname: selectedOption.getAttribute('data-fname'),
          fman: selectedOption.getAttribute('data-fman'),
          fdis: +selectedOption.getAttribute('data-fdis'),
        };
    
        setMandatoryField(selectedObject);
      };
 
    async function getPoster(){
        if (!clientId || !deptId) {
            setPosterList([]);
            return;
        }
        const spkCount = allSpeaker.length;
         try {
             const res = await axios.post(`${API_URL}/poster/getPoster`,{deptId,clientId,spkCount});
             if(res.data.errorCode==="1"){
                 setPosterList(res.data.data || [])
             } else {
                 setPosterList([])
             }
         } catch (error) {
            console.log(error)
            setPosterList([])
         }
     }
 
     const handelPosterSelect = (postename,posterId)=>{
       
 
         setPosterSelect(postename)
         setPosterId(posterId)
     }
 
     async function AddPoster(){
 
         try {
             const res = await axios.post(`${API_URL}/poster/addPoster`,{pname:posterSelect,fkmid,fkwcid,fkpid:posterid});
             if(res.data.errorCode==="1"){
 
                navigate("/dashboard")
             }
         } catch (error) {
            console.log(error) 
         }
     }
 
     useEffect(()=>{
         getPoster();
     },[allSpeaker, clientId, deptId])

     useEffect(()=>{
         if (currentIndex === 4) getPoster();
     },[currentIndex])

     useEffect(() => {
       const loadClients = async () => {
         try {
           if (roleId === "101") {
             const res = await axios.get(`${API_URL}/auth/getClient`);
             if (res?.data?.errorCode === "1") setClients(res.data.data || []);
           } else {
             const res = await axios.post(`${API_URL}/auth/getClientAdmin`, { userId });
             const rows = res?.data?.data || [];
             setClients(rows);
             if (rows[0]?.client_code && !clientId) {
               handelSetClientId(rows[0].client_code);
             }
           }
         } catch (error) {
           console.log(error);
         }
       };
       loadClients();
     }, []);

     useEffect(() => {
       if (!clientId) {
         setDepartments([]);
         return;
       }
       const loadDepartments = async () => {
         try {
           const res = await axios.post(`${API_URL}/auth/getDepartment`, { clientId });
           if (res?.data?.errorCode === "1") {
             const depts = res.data.data || [];
             setDepartments(depts);
             const hasCurrent = depts.some((d) => String(d.DeptId) === String(deptId));
             if (!hasCurrent) {
               if (depts.length === 1 || (roleId !== "101" && depts.length > 0)) {
                 handelSetDeptId(depts[0].DeptId);
               } else {
                 handelSetDeptId(null);
               }
             }
           }
         } catch (error) {
           console.log(error);
         }
       };
       loadDepartments();
     }, [clientId]);
 
   
     const handelSubmit = ()=>{
         if(!posterSelect){
             toast.error("Please select poster")
             return;
         }
         //console.log(posterSelect,fkmid)
         AddPoster()
     }
 

     // for speaker 

    

     const handleCheckboxChange = (fieldCode,fieldMandatory,fieldName,fisplayOrder) => {
        const updatedSelectedCheckboxes = [...selectedCheckboxes];

        const checkboxIndex = updatedSelectedCheckboxes.findIndex(
          (checkbox) => checkbox.fcode === fieldCode
        );
      
        if (checkboxIndex !== -1) {
          // Remove the checkbox if it's already selected
          updatedSelectedCheckboxes.splice(checkboxIndex, 1);
        } else {
          // Add the checkbox if it's not selected
          updatedSelectedCheckboxes.push({ fcode: fieldCode, fname: fieldName,fman:fieldMandatory, fdis:fisplayOrder });
        }
      
        setSelectedCheckboxes(updatedSelectedCheckboxes);
     };
     
     const fetchFilterData = async ()=>{

        if(mandatoryField.fcode==0){
            return;
          }
       
           const filterdata1 = formData.filter((e)=>{
               return e.FieldCode != mandatoryField.fcode
           });
           
           setFilterData(filterdata1)
        
     }

     useEffect(()=>{
        fetchFilterData();
     },[mandatoryField])
   // console.log("selected checkBoxses", selectedCheckboxes)
 
     const handelAddSpeaker = async()=>{

        if(!image || !filled(name) || !filled(qualification)){
            toast.error('Speaker photo, name and qualification are required');
            return;
        }
         setLoader(true)
        const formData = new FormData();

        formData.append('image',image);
        formData.append('name',name);
        formData.append('qualification',qualification);
        formData.append('line1',line1);
        formData.append('line2',line2);
        formData.append('line3',line3);
        formData.append('fkmid',fkmid);
        formData.append('fkwcid',fkwcid);


       try {
          const res = await axios.post(`${API_URL}/speaker/addSpeaker`,formData);
          //console.log(res)
           if(res.data.errorCode==="1"){
               getSpeaker();
               setIsPopUpOpen(false);
           }
       } catch (error) {
        console.log(error)
       }
       setLoader(false)
       setImage("");
       setName("");
       setQualification("");
       setLine1("")
       setLine2("")
       setLine3("") 

        
    }

    const handelSpekerDelete = async(id,imgname)=>{
       
        setSpekerId(id);
        setSpeakerImage(imgname);
        setShowConfirmation(true)
        // try {
        //     const res = await axios.patch(
        //       `${API_URL}/speaker/deleteSpeaker/${id}`,{imgname}
        //     );
        //     if(res.data.errorCode=="1"){
        //       toast.success("Speaker Delete Successfully")
        //      }
        //      getSpeaker();
           
        //   } catch (error) {
        //     console.log(error);
        //   }
    }


    const handelSpeakerUpdate = async(id)=>{
       if(!filled(name1) || !filled(qualification1)){
            toast.error('Speaker name and qualification are required');
            return;
       }

       setLoader(true)
        const formData = new FormData();

        formData.append('image',image1);
        formData.append('name',name1);
        formData.append('qualification',qualification1);
        formData.append('line1',line11);
        formData.append('line2',line21);
        formData.append('line3',line31);
        formData.append('imgname',imageName);
        try {
            const res  = await  axios.patch(`${API_URL}/speaker/updateSpeaker/${id}`,
            formData
            );
             
            
           
             if(res.data.errorCode=="1"){
                 getSpeaker()
                setIsEditPopUpOpen(false)
             }
          } catch (error) {
              console.log(error)
          }

          setLoader(false)

    }


    const handleConfirm = async()=>{
        setShowConfirmation(false);
        const id = speakerId;
        try {
            setLoader(true)
            const res = await axios.patch(
              `${API_URL}/speaker/deleteSpeaker/${id}`,{imgname:speakerImage}
            );
            if(res.data.errorCode=="1"){
              setLoader(false)
              //toast.success("Speaker Delete Successfully")

             }
             getSpeaker();
           
          } catch (error) {
            setLoader(false)
            console.log(error);
          }

    }

    const handleCancel = () => {
        setShowConfirmation(false);
      };
   
     
     async function getSpeaker(){

        if(!fkmid) return;

        try {
          const res  = await  axios.get(`${API_URL}/speaker/getSpeaker/${fkmid}`);

         
           if(res.data.errorCode=="1"){
            setSpeaker(res.data.data)
           }
        } catch (error) {
            console.log(error)
        }
    }

    async function getSpeakerById(id){
        try {
            setLoader(true)
          const res  = await  axios.get(`${API_URL}/speaker/getSpeakerById/${id}`);

          console.log(res)
  
           if(res.data.errorCode=="1"){

            const sdata = res?.data?.data[0]

            setImage1('')
            setName1(sdata.SpkName)
            setImageName(sdata.SpkImage)
            setQualification1(sdata.SpkDesignation)
            setLine11(sdata.Bio1)
            setLine21(sdata.Bio2)
            setLine31(sdata.Bio3)
            setSid(sdata.Id)
            setLoader(false)
            //setSingalSpeaker(res.data.data[0])
           }
        } catch (error) {
            setLoader(false)
            console.log(error)
        }
    }


    useEffect(()=>{
        getSpeaker()
    },[])
 
 
    //  useEffect(()=>{
    //      getSpeaker()
    //  },[])
 


     const handelShowPreview = (postername)=>{
        setIsPreviewOpen(true)
        setSelectedPoster(postername)
    }

    const handelSetPopUp = ()=>{
        setIsPopUpOpen(true)
    }

    const handelSetEditPopUp = async(id)=>{
        setIsEditPopUpOpen(true)
        console.log(id, "inside delete popup")
        getSpeakerById(id)
    }

    const handelClosePopup = ()=>{
        setIsPopUpOpen(false)
    }

    const handelCloseEditPopup = ()=>{
        setIsEditPopUpOpen(false)
    }

    const handelClosePreviewPopup = ()=>{
        setIsPreviewOpen(false)
    }


  
    const handelIndexChange = (value)=>{
        setCurrentIndex(value)
    }

    const handelIndexChange1 = (value)=>{
        if(allSpeaker.length<=0){
            toast.error("Please add speaker");
            return;
        }
        setCurrentIndex(value)
    }

    const handelDataSubmit = ()=>{
        if(!clientId || !deptId){
            toast.error("Please select Client and Department");
            return;
        }
        if(!filled(title) || !filled(sdate) || !filled(duration) || !filled(cname) || !filled(cmobile)){
            toast.error("Please fill all required fields");
            return;
        }
        if(!durationOk(duration)){
            toast.warn("Enter duration between 1 and 45 minutes");
            return;
        }
        if(!mobileOk(cmobile)){
            toast.error("Enter a 10 digit coordinator mobile number");
            return;
        }
         createMeeting();
    }

    const createMeeting = async () => {

        setLoader(true);
        
        try {
          const response = await axios.post(`${API_URL}/checkDate`,{meetingDate:sdate}); // You can pass any request data here
          
          console.log("ressssssssssssssss", response);
          if(response?.data?.errorCode =='1'){
            const hostId = response?.data?.data[0]?.Account_id
            const accountNum = response?.data?.data[0]?.Account_no
    
            console.log(hostId)
            const res = await axios.post(`${API_URL}/virtualMeet/createMeeting`,{topic:title,duration,start_time:sdate,hostId,cname,cmobile,deptId,clientId,userId})
            console.log("after meeting created",res)

            if(res.data.errorCode=="1"){
                setfkmid(res.data.pmid)
                setfkwcid(res.data.wcid)
                setCurrentIndex(2)
                setLoader(false);
                toast.success(`meeting created in account ${accountNum}`)
            } else {
                setLoader(false);
                toast.error(res.data?.message || "Failed to create meeting");
            }
          }
          else{
            
          setLoader(false)
          console.log(response?.data?.message)
          toast.error("all account have meeting try different date");
        
          }
        } catch (error) {
            setLoader(false)
            toast.error(error?.response?.data?.message || "Failed to create meeting");
          console.log(error);
        }
        
      };


      // for form data 

       
      async function getFormDataMandatory(){
        if (!clientId) return;
        try {
          const res  = await  axios.post(`${API_URL}/form/getFormFieldMandatory`,{clientId});

         
           if(res.data.errorCode=="1"){
            setFormData(res.data.data)
           }
        } catch (error) {
            console.log(error)
        }
    }

    async function getFormDataOptional(){
        if (!clientId) return;
        try {
          const res  = await  axios.post(`${API_URL}/form/getFormFieldOptional`,{clientId});

         
           if(res.data.errorCode=="1"){
            setFormDataOptinal(res.data.data)
           }
        } catch (error) {
            console.log(error)
        }
    }

    useEffect(()=>{
        getFormDataMandatory();
        getFormDataOptional()
    },[clientId])

  // for host 

  const handelConfigurationSubmit = async()=>{
    

    if(!fkmid){
        alert("require fk mid")
        return;
    }
    if(!filled(hostUserName) || !filled(hostPassword) || !mandatoryField || !mandatoryField.fcode){
        toast.error("Mandatory field, host username and host password are required")
        return;
    }
    try {
        setLoader(true)
        // Assuming mandatoryField is defined elsewhere
        //selectedCheckboxes.push(mandatoryField);
        const newArray = [...selectedCheckboxes, mandatoryField];
            console.log("clg new array",newArray)

        
        await addHost();
        await addFormField(newArray);
        toast.success("Configuration Added");
       setCurrentIndex(3)
    } catch (error) {
        console.error('An error occurred during configuration submission:', error);
        // Handle errors, show user-friendly messages, or log for debugging
    }
    setLoader(false)
 }

 async function addHost(){
    try {
        const res = await axios.post(`${API_URL}/form/addHost`,{hostUserName,hostPassword,fkmid})
        console.log(res)
    } catch (error) {
       console.log(error) 
    }
 }

 async function addFormField(newArray){
    try {
        const res = await axios.post(`${API_URL}/form/addFormField`,{data:newArray,fkmid,fkwcid})
        console.log(res)
    } catch (error) {
       console.log(error) 
    }
 }


const [isWebcastLive, setIsWebcastLive] = useState(false);



   
 console.log("iswebcastLive for Virtual meeting",isWebcastLive)
 
  return loader ? <Loader/> : (
    <>
    <div className="pcoded-content">
                            <div className="pcoded-inner-content">
                                <div className="main-body">
                                    <div className="page-wrapper">

                                        <div className="page-body">
                                            <div className="nc-form-card">
                                        <div className="px-8 py-6 border-b border-gray-100">
    <h2 className="text-xl font-semibold text-gray-800">
      Add Virtual Meeting
    </h2>
    <p className="text-sm text-gray-500 mt-1">
      Fill all details to create meeting
    </p>
  </div>
                                                <div className="p-4">
                                                   
                                                    <div className="row ">
                                                        <div className="col-lg-12 col-xl-12">
                                                           
                                                         
                                                         <MeetingSteps
  steps={[
    { id: 1, label: "Meeting Details" },
    { id: 2, label: "Configuration" },
    { id: 3, label: "Speaker Details" },
    { id: 4, label: "Select Template" },
  ]}
  current={currentIndex}
  onChange={handelIndexChange}
/>
                                                            
                                                            <div className="tab-content card-block">
                                                                {currentIndex===1 ? (
                                                             <div className="grid grid-cols-2 md:grid-cols-2 gap-6">

  {roleId === "101" && (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Client <span className="nc-req">*</span>
      </label>
      <select
        value={clientId || ""}
        onChange={(e) => {
          handelSetClientId(e.target.value);
          handelSetDeptId(null);
        }}
        className="w-full h-11 rounded-lg border border-blue-200 px-3 bg-white
                   focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="">Select client</option>
        {clients.map((c) => (
          <option key={c.ClientCode} value={c.ClientCode}>
            {c.FullName}
          </option>
        ))}
      </select>
    </div>
  )}

  <div className={roleId === "101" ? "" : "md:col-span-2"}>
    <label className="block text-sm font-medium text-gray-700 mb-1">
      Department <span className="nc-req">*</span>
    </label>
    <select
      value={deptId || ""}
      onChange={(e) => handelSetDeptId(e.target.value)}
      className="w-full h-11 rounded-lg border border-blue-200 px-3 bg-white
                 focus:outline-none focus:ring-2 focus:ring-blue-500"
    >
      <option value="">Select department</option>
      {departments.map((d) => (
        <option key={d.DeptId} value={d.DeptId}>
          {d.DeptName}
        </option>
      ))}
    </select>
  </div>

  {/* Title */}
  <div className="md:col-span-2">
    <label className="block text-sm font-medium text-gray-700 mb-1">
      Meeting Title <span className="nc-req">*</span>
    </label>
    <input
      type="text"
      onChange={(e) => setTitle(e.target.value)}
      className="w-full h-11 rounded-lg border border-blue-200 px-3
                 focus:outline-none focus:ring-2 focus:ring-blue-500"
      placeholder="Enter meeting title"
    />
  </div>

  {/* Date */}
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">
      Meeting Date <span className="nc-req">*</span>
    </label>
    <input
      type="datetime-local"
      onChange={(e) => setDate(e.target.value)}
      className="w-full h-11 rounded-lg border border-blue-200 px-3
                 focus:outline-none focus:ring-2 focus:ring-blue-500"
    />
  </div>

  {/* Duration */}
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">
      Duration (minutes) <span className="nc-req">*</span>
    </label>
    <input
      type="number"
      placeholder="Enter duration"
      onChange={(e) => setDuration(e.target.value)}
      className="w-full h-11 rounded-lg border border-blue-200 px-3
                 focus:outline-none focus:ring-2 focus:ring-blue-500"
    />
  </div>

  {/* Coordinator */}
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">
      Coordinator Name <span className="nc-req">*</span>
    </label>
    <input
      type="text"
      onChange={(e) => setMCoordinatorName(e.target.value)}
      className="w-full h-11 rounded-lg border border-blue-200 px-3
                 focus:outline-none focus:ring-2 focus:ring-blue-500"
    />
  </div>

  {/* Mobile */}
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-1">
      Coordinator Mobile <span className="nc-req">*</span>
    </label>
    <input
      type="number"
      onChange={(e) => setMobileNumber(e.target.value)}
      className="w-full h-11 rounded-lg border border-blue-200 px-3
                 focus:outline-none focus:ring-2 focus:ring-blue-500"
    />
  </div>
<div className="mt-6">
  <label className="block text-sm font-medium text-gray-700 mb-3">
    Is Webcast Live
  </label>

  <div className="flex items-center gap-3">
    
    {/* Toggle */}
    <button
      type="button"
      onClick={() => setIsWebcastLive(!isWebcastLive)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition
        ${isWebcastLive ? "bg-blue-600" : "bg-gray-300"}
      `}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition
          ${isWebcastLive ? "translate-x-6" : "translate-x-1"}
        `}
      />
    </button>

    {/* Label */}
    <span className="text-sm font-medium text-gray-700">
      {isWebcastLive ? "Live" : "Not Live"}
    </span>

  </div>
</div>
<div className="flex justify-end mt-8">
  <button
    onClick={handelDataSubmit}
    className="px-6 h-11 rounded-lg bg-blue-600 text-white font-semibold
               shadow-sm hover:bg-blue-700 transition"
  >
    Next →
  </button>
</div>
</div>
                                                                ): currentIndex===2 ? (
        <div className="space-y-6">

  {/* Mandatory Field */}
  <div className="grid md:grid-cols-3 gap-4 items-start">
    <label className="text-sm font-semibold text-gray-700 md:pt-3">
      Mandatory Field <span className="nc-req">*</span>
    </label>

    <div className="md:col-span-2">
      <select
        name="select"
        onChange={handleSelectChange}
        className="w-full h-11 rounded-xl border border-blue-200 px-4 text-sm
                   focus:outline-none focus:ring-2 focus:ring-blue-500
                   bg-white"
      >
        <option value="">Select Value</option>
        {formData?.map((e) => (
          <option
            key={e.Fid}
            value={e.FieldCode}
            data-fcode={e.FieldCode}
            data-fname={e.FieldName}
            data-fman={e.FieldMandatory}
            data-fdis={e.DisplayOrder}
          >
            {e.FieldName}
          </option>
        ))}
      </select>
    </div>
  </div>

  {/* Optional Fields */}
  <div className="grid md:grid-cols-3 gap-4 items-start">
    <label className="text-sm font-semibold text-gray-700 md:pt-2">
      Optional Fields
    </label>

    <div className="md:col-span-2">
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">

        {/* Optional list */}
        {formDataOptinal?.map((e) => (
          <label
            key={e.Fid}
            className="flex items-center gap-2 p-2 rounded-lg
                       hover:bg-blue-50 cursor-pointer border border-gray-100"
          >
            <input
              type="checkbox"
              value={e.FieldCode}
              checked={selectedCheckboxes.some(
                (checkbox) => checkbox.fcode === e.FieldCode
              )}
              onChange={() =>
                handleCheckboxChange(
                  e.FieldCode,
                  e.FieldMandatory,
                  e.FieldName,
                  e.DisplayOrder
                )
              }
              className="h-4 w-4 text-blue-600 rounded
                         focus:ring-blue-500 border-gray-300"
            />
            <span className="text-sm text-gray-700">{e.FieldName}</span>
          </label>
        ))}

        {/* Filtered list */}
        {filterData?.map((e) => (
          <label
            key={e.Fid}
            className="flex items-center gap-2 p-2 rounded-lg
                       hover:bg-blue-50 cursor-pointer border border-gray-100"
          >
            <input
              type="checkbox"
              value={e.FieldCode}
              checked={selectedCheckboxes.some(
                (checkbox) => checkbox.fcode === e.FieldCode
              )}
              onChange={() =>
                handleCheckboxChange(
                  e.FieldCode,
                  "O",
                  e.FieldName,
                  e.DisplayOrder
                )
              }
              className="h-4 w-4 text-blue-600 rounded
                         focus:ring-blue-500 border-gray-300"
            />
            <span className="text-sm text-gray-700">{e.FieldName}</span>
          </label>
        ))}

      </div>
    </div>
  </div>

  {/* Host Username */}
  <div className="grid md:grid-cols-3 gap-4 items-start">
    <label className="text-sm font-semibold text-gray-700 md:pt-3">
      Host Username <span className="nc-req">*</span>
    </label>

    <div className="md:col-span-2">
      <input
        type="text"
        value={hostUserName}
        onChange={(e) => setHostUserName(e.target.value)}
        placeholder="Enter host username"
        className="w-full h-11 rounded-xl border border-blue-200 px-4 text-sm
                   focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  </div>

  {/* Host Password */}
  <div className="grid md:grid-cols-3 gap-4 items-start">
    <label className="text-sm font-semibold text-gray-700 md:pt-3">
      Host Password <span className="nc-req">*</span>
    </label>

    <div className="md:col-span-2">
      <input
        type="password"
        value={hostPassword}
        onChange={(e) => setHostPassword(e.target.value)}
        placeholder="Enter host password"
        className="w-full h-11 rounded-xl border border-blue-200 px-4 text-sm
                   focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  </div>

  {/* Buttons */}
  <div className="flex items-center justify-between pt-4">
    <button
      onClick={() => handelIndexChange(1)}
      className="px-5 h-11 rounded-lg border border-gray-300
                 text-gray-700 font-medium hover:bg-gray-50 transition"
    >
      ← Previous
    </button>

    <button
      onClick={handelConfigurationSubmit}
      className="px-6 h-11 rounded-lg bg-blue-600 text-white font-semibold
                 shadow hover:bg-blue-700 transition"
    >
      Next →
    </button>
  </div>

</div>
): currentIndex===3 ? (
    <div className="tab-pane active">

  {/* Top Action */}
  <div className="flex items-center justify-between mb-6">
    <h3 className="text-lg font-semibold text-gray-800">
      Speaker Details
    </h3>

    <button
      onClick={handelSetPopUp}
      className="inline-flex items-center gap-2 px-4 py-2
                 bg-blue-600 hover:bg-blue-700
                 text-white text-sm font-semibold
                 rounded-lg shadow transition"
    >
      <i className="icofont icofont-plus"></i>
      Add Speaker
    </button>
  </div>

  {/* Speaker List */}
  <div className="space-y-4">
    {allSpeaker && allSpeaker.length > 0 ? (
      allSpeaker.map((e) => (
        <div
          key={e.Id}
          className="flex items-center justify-between
                     bg-white border border-gray-200
                     rounded-xl p-4 shadow-sm hover:shadow-md transition"
        >
          {/* Left: Image + Info */}
          <div className="flex items-center gap-4">
            <img
              crossOrigin="anonymous"
              src={`${API_URL}/uploads/speaker/${e.SpkImage}`}
              alt="speaker"
              className="w-16 h-16 rounded-full object-cover border"
            />

            <div>
              <h4 className="font-semibold text-gray-800">
                {e.SpkName}
              </h4>
              <p className="text-sm text-gray-500">
                {e.SpkDesignation}
              </p>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => handelSetEditPopUp(e.Id)}
              className="w-9 h-9 flex items-center justify-center
                         rounded-full bg-blue-100 text-blue-600
                         hover:bg-blue-200 transition"
            >
              <i className="icofont icofont-edit"></i>
            </button>

            <button
              onClick={() =>
                handelSpekerDelete(e.Id, e.SpkImage)
              }
              className="w-9 h-9 flex items-center justify-center
                         rounded-full bg-red-100 text-red-600
                         hover:bg-red-200 transition"
            >
              <i className="icofont icofont-trash"></i>
            </button>
          </div>
        </div>
      ))
    ) : (
      <div className="text-center py-10 text-gray-400">
        No speakers added yet
      </div>
    )}
  </div>

  {/* Footer Buttons */}
  <div className="flex justify-between mt-8">
    <button
      onClick={() => handelIndexChange(2)}
      className="px-5 py-2 rounded-lg border border-gray-300
                 text-gray-600 hover:bg-gray-100 transition"
    >
      ← Previous
    </button>

    <button
      onClick={() => handelIndexChange1(4)}
      className="px-5 py-2 rounded-lg
                 bg-blue-600 hover:bg-blue-700
                 text-white font-semibold shadow transition"
    >
      Next →
    </button>
  </div>

</div>
                                                                ):currentIndex===4 ? (
                                                                    
                                                                  <div className="tab-pane active">
  {/* Grid */}
 <form action="" id="Test &amp; Survey" method="post"
                                                                         className="card tabcontent" style={{display:'block'}}>
                                                                         <div className="row row-cards row-deck">
                                                                         {posteList && posteList.length>0 ? posteList.map((e)=>(
 
                                                                                 <div key={e.poster_id} className="col-sm-6 col-xl-4">
                                                                                     <div className={posterid === e.poster_id ? "card is-selected" : "card"}>
                                                                                         <div className="containerc">
                                                                                             <img 
                                                                                         crossOrigin="anonymous"
                                                                                         src={`${API_URL}/uploads/poster/${e.poster_name}`}
                                                                                                 alt="" className="imgposter"/>
 
                                                                                             <div className="overlay">
                                                                                                 <div className="text"><button
                                                                                                         onClick={()=>handelShowPreview(e.poster_name)}
                                                                                                         type="button"
                                                                                                         className="btn btn-danger"
                                                                                                         data-toggle="modal"
                                                                                                         data-target="#exampleModal2"><i
                                                                                                             className="fe fe-file mr-2"></i>Preview
                                                                                                         Invite</button><button
                                                                                                         type="button"
                                                                                                         className="btn btn-danger mt-2"><i
                                                                                                             className="fe fe-code mr-2"></i>Preview
                                                                                                         Website</button>
                                                                                                 </div>
                                                                                             </div>
 
                                                                                         </div>
                                                                                         <button type="button"
                                                                                         onClick={()=>handelPosterSelect(e.poster_name,e.poster_id)}
                                                                                             className="btn btn-primary mx-auto mt-3 mb-3">{posterid === e.poster_id ? "Selected" : "Select"}</button>
                                                                                     </div>
                                                                                 </div>
                                                                                 )) : (
                                                                          <p className="nc-template-empty">No templates are available for this speaker count.</p>
                                                                        )}
 
 
                                                                         </div>
 
                                                                     </form>

  {/* Bottom Buttons */}
  <div className="flex justify-between mt-8">
    <button
      onClick={() => handelIndexChange(2)}
      className="px-6 py-2 rounded-lg bg-gray-100 text-gray-700 font-semibold
                 hover:bg-gray-200 transition"
    >
      ← Previous
    </button>

    <button
      onClick={handelSubmit}
      className="px-6 py-2 rounded-lg bg-blue-600 text-white font-semibold
                 hover:bg-blue-700 shadow-md transition"
    >
      Submit →
    </button>
  </div>
</div>
                                                                )
                                                                :("")}
                                                                
                                                                
                                                                
                                                                
                                                            </div>
                                                        </div>

                                                    </div>
                                                    
                                                </div>
                                            </div>
                                        </div>

                                        <div id="styleSelector">

                                        </div>
                                    </div>

                                </div>
                            </div>
                       
                       
                        </div>

                        {showConfirmation && (
              <ConfirmationPopup
                message="Are you sure you want to Delete Speaker?"
                onConfirm={() => handleConfirm()}
                onCancel={handleCancel}
              />
            )}
            
                {isPopUpOpen && (
  <div
    className="nc-modal fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
    onClick={() => setIsPopUpOpen(false)}
  >
    <div
      className="w-full max-w-lg bg-white rounded-2xl shadow-2xl p-6"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
<div className="flex items-center justify-between mb-6 pb-3 border-b border-gray-100">
        <h3 className="text-xl font-semibold text-gray-800">
          Add Speaker
        </h3>
        <button
  onClick={handelClosePopup}
  className="w-9 h-9 flex items-center justify-center
             rounded-full bg-gray-100 hover:bg-red-100
             text-gray-500 hover:text-red-600
             text-xl font-bold transition"
>
  ×
</button>
      </div>

      {/* Avatar Upload */}
      <div className="flex flex-col items-center mb-6">
        <div className="relative group">
          <img
            src={image ? URL.createObjectURL(image) : "/images/userimg.png"}
            alt="Speaker"
            className="w-24 h-24 rounded-full object-cover border-4 border-gray-100 shadow"
          />

          <label
            htmlFor="upload-input"
            className="absolute inset-0 flex items-center justify-center
                       bg-black/40 rounded-full opacity-0 group-hover:opacity-100
                       cursor-pointer transition"
          >
            <i className="fas fa-pen text-white"></i>
          </label>
        </div>

        <input
          id="upload-input"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => setImage(e.target.files[0])}
        />

        <p className="text-sm text-gray-500 mt-2">Speaker Photo <span className="nc-req">*</span></p>
      </div>

      {/* Form */}
      <div className="space-y-4">
        <ModernInput
          label="Speaker Name"
          required
          placeholder="Enter speaker name"
          onChange={(e) => setName(e.target.value)}
        />

        <ModernInput
          label="Speaker Qualification"
          required
          placeholder="Enter qualification"
          onChange={(e) => setQualification(e.target.value)}
        />

        <ModernInput
          label="Speaker Bios Line 1"
          placeholder="Enter bio line"
          onChange={(e) => setLine1(e.target.value)}
        />

        <ModernInput
          label="Speaker Bios Line 2"
          placeholder="Enter bio line"
          onChange={(e) => setLine2(e.target.value)}
        />

        <ModernInput
          label="Speaker Bios Line 3"
          placeholder="Enter bio line"
          onChange={(e) => setLine3(e.target.value)}
        />
      </div>

      {/* Footer */}
      <div className="flex justify-end mt-8">
        <button
          onClick={handelAddSpeaker}
          className="px-6 py-2.5 rounded-lg
                     bg-blue-600 hover:bg-blue-700
                     text-white font-semibold shadow
                     transition"
        >
          Submit
        </button>
      </div>
    </div>
  </div>
)}

          {isEditPopUpOpen && (
  <div
    className="nc-modal fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
    onClick={handelCloseEditPopup}
  >
    <div
      className="w-full max-w-lg rounded-2xl bg-white shadow-2xl overflow-hidden"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b">
        <h5 className="text-xl font-semibold text-gray-800">
          Edit Speaker
        </h5>

        <button
          onClick={handelCloseEditPopup}
          className="w-9 h-9 flex items-center justify-center rounded-full
                     bg-gray-100 hover:bg-red-100
                     text-gray-500 hover:text-red-600
                     text-lg font-bold transition"
        >
          ✕
        </button>
      </div>

      {/* Body */}
      <div className="p-6 space-y-4">
        {/* Avatar */}
        <div className="text-center">
          <div className="relative inline-block">
            <img
              src={
                image1
                  ? URL.createObjectURL(image1)
                  : `${API_URL}/uploads/speaker/${imageName}`
              }
              alt="Speaker"
              className="w-28 h-28 rounded-full object-cover border-4 border-blue-100 shadow"
              crossOrigin="anonymous"
            />

            <label
              htmlFor="upload-input-edit"
              className="absolute bottom-0 right-0 w-8 h-8 flex items-center justify-center
                         rounded-full bg-blue-600 text-white text-sm cursor-pointer
                         hover:bg-blue-700 transition"
            >
              ✎
            </label>
          </div>

          <p className="text-sm text-gray-500 mt-2">Speaker Photo</p>

          <input
            id="upload-input-edit"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => setImage1(e.target.files[0])}
          />
        </div>

        {/* Modern Input helper */}
        {[
          {
            label: "Speaker Name",
            required: true,
            value: name1,
            setter: setName1,
            placeholder: "Enter speaker name",
          },
          {
            label: "Speaker Qualification",
            required: true,
            value: qualification1,
            setter: setQualification1,
            placeholder: "Enter qualification",
          },
          {
            label: "Speaker Bios Line 1",
            value: line11,
            setter: setLine11,
            placeholder: "Enter bio line",
          },
          {
            label: "Speaker Bios Line 2",
            value: line21,
            setter: setLine21,
            placeholder: "Enter bio line",
          },
          {
            label: "Speaker Bios Line 3",
            value: line31,
            setter: setLine31,
            placeholder: "Enter bio line",
          },
        ].map((field, idx) => (
          <div key={idx}>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {field.label}{field.required ? <span className="nc-req">*</span> : null}
            </label>

            <input
              type="text"
              value={field.value}
              onChange={(e) => field.setter(e.target.value)}
              placeholder={field.placeholder}
              className="w-full h-11 px-4 rounded-xl
                         border border-blue-300 bg-white
                         placeholder-gray-400
                         focus:outline-none
                         focus:ring-2 focus:ring-blue-500/40
                         focus:border-blue-500
                         hover:border-blue-400
                         transition-all duration-200"
            />
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="flex justify-end px-6 py-4 border-t">
        <button
          onClick={() => handelSpeakerUpdate(sid)}
          className="h-11 px-6 rounded-xl bg-blue-600 text-white font-semibold
                     shadow hover:bg-blue-700 active:scale-95
                     transition-all duration-200"
        >
          Update Speaker
        </button>
      </div>
    </div>
  </div>
)}
            
            {isPreviewOpen && (
  <div
    className="nc-modal fixed inset-0 z-50 flex items-center justify-center
               bg-black/50 backdrop-blur-sm p-4"
    onClick={handelClosePreviewPopup}
  >
    <div
      className="w-full max-w-3xl rounded-2xl bg-white shadow-2xl overflow-hidden"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b">
        <h5 className="text-lg font-semibold text-gray-800">
          Poster Preview
        </h5>

        <button
          onClick={handelClosePreviewPopup}
          className="w-10 h-10 flex items-center justify-center
                     rounded-full bg-gray-100 hover:bg-red-100
                     text-gray-500 hover:text-red-600
                     text-xl font-bold transition"
        >
          ✕
        </button>
      </div>

      {/* Body */}
      <div className="p-6 flex justify-center">
        <img
          crossOrigin="anonymous"
          src={`${API_URL}/uploads/poster/${selectedPoster}`}
          alt="Poster Preview"
          className="max-h-[70vh] w-auto rounded-xl shadow-lg object-contain"
        />
      </div>
    </div>
  </div>
)}

    </>
  )
}

export default VirtualMeeting