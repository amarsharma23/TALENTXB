import React from "react"; 
import { useState, useContext, useEffect, useRef } from "react";
import InternetStatus from "../../Generators/InterNet";
import { UserContext } from "../../Global/userContext";
import axios from "axios";
import { Drawer, Input, } from "antd";
import TextArea from "antd/es/input/TextArea";
import { BounceLoader, DotLoader, SquareLoader } from "react-spinners";



export default function Navbar() {
  const url = import.meta.env.VITE_API_URI
  const isOnline = InternetStatus()
  const { user, setviewCount, isprofileOpen, setisprofileOpen, setgetOpenProfile, setAIResponseJson, setsuccessRespond } = useContext(UserContext);
  const [totalSeenCV, settotalSeenCV] = useState(0)
  const loggedInUser = user
  const [isOpen, setisOpen] = useState(false)
  const [isDrawOpen, setisDrawOpen] = useState(false)
  const [userPrompt, setuserPrompt] = useState('')
  const [userHistory, setUserHistory] = useState([]);
  const [genAIREsponse, setgenAIREsponse] = useState([])
  const [loading, setloading] = useState(false)
  const [chatHistory, setChatHistory] = useState([]); 
  const [isAutoSearchSelected, setisAutoSearchSelected] = useState(false)
  const [AIinitialData, setAIinitialData] = useState({})
// Each element: { user: "prompt", ai: "response" | null }


  const toogleDrawer = () => {
    setisDrawOpen(prev => !prev)
    console.log(isDrawOpen)
  }

  const toogleAutoSearch = () => {
    setisAutoSearchSelected(prev => !prev)
  }

  const handleIsOpenSidebar = () =>{
    setisOpen(prev => !prev)

  }

  const chatEndRef = useRef(null);

  // Auto scroll when chatHistory changes
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatHistory]);

useEffect(()=>{
  const handleGetView = async () => {
    
    try {
        const response = await axios.get(`${url}/api/account/getview`, {
        params: { recruiterId: user.role === 'recruiter'? user.id : user.recruiter._id },
        withCredentials: true,
        headers: { "Content-Type": "application/json" }
        });

        settotalSeenCV(response.data.view.totalView);
        setgetOpenProfile(response.data.view.viewedProfiles);
        setviewCount(response.data.view.totalView);
        sessionStorage.setItem("seenProfiles", response.data.view.viewedProfiles);
    } catch (error) {
        console.error("Error fetching view data:", error.message);
    }finally{
      setisprofileOpen(false)
    }

  };

  handleGetView()
},[isprofileOpen])


const handleSubmit = () => {
  if (!userPrompt) return;
  if(loading) return;

  // Add a new chat entry with null AI response initially
  setChatHistory(prev => [...prev, { user: userPrompt, ai: null }]);
  setuserPrompt("");

  askGemini(userPrompt);
};

useEffect(() => {
  console.log("Ai initial Data:", AIinitialData);
}, [AIinitialData]);


async function askGemini(prompt) {
  try {
     setloading(true)
    const res = await fetch(`${url}/admin/api/ask`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, autoSearch : isAutoSearchSelected }),
    });

    const data = await res.json(); 
    if(data.success) setsuccessRespond(true)
    // console.log("Gemini Response:", data.text);
    let fullText ;
    if(isAutoSearchSelected){
      setAIinitialData(data.text);
      setAIResponseJson(data.text)
      // console.log("AI Data:", data.text);
      fullText = "Your Search is ready. Please check the search page.";
    }else{
      fullText = data.text;
    }

    setChatHistory(prev => {
      const newArr = [...prev];
      const lastIndex = newArr.length - 1;
      newArr[lastIndex].ai = fullText; // full AI text
      newArr[lastIndex].displayedText = ""; // reset displayed text
      return newArr;
    });

    // Animate typing
    let i = 0;
    const interval = setInterval(() => {
      setChatHistory(prev => {
        const newArr = [...prev];
        const lastIndex = newArr.length - 1;
        newArr[lastIndex].displayedText = fullText.slice(0, i + 1);
        return newArr;
      });
      i++;
      if (i >= fullText?.length) clearInterval(interval);
    }, 30); // 30ms per character (~33 chars/sec)
    
  } catch (error) {
    console.log("Error fetching view data:", error.message);
  }finally{
    setloading(false)
    if(isAutoSearchSelected){
      setisDrawOpen(false)
    }
  }
}  

const handleEnterKey = (e, key) =>{
  if (e.key === 'Enter'){
     handleSubmit()
    setuserPrompt("")
  }
}



  return (
    <nav className=" shadow py-2 max-lg:pl-20 px-6 flex justify-between items-center fixed z-10 w-full">
      {/* Logo */}
      <div className="flex gap-2 items-center  pl-10">
        <div  className="h-12 w-22 flex items-center justify-center font-bold text-slate-500">
          <img src="./images/banksterIndia.png" alt="" />
          </div>           
        <div>
          {isOnline? (
          <p></p>
        ):(
          <div className="flex gap-2 text-gray-400 items-center ">
            <i className="ri-cloud-off-line"></i>
            <p>No internet</p>        
          </div>
            )
          }
        </div>

      </div>


        <div className="flex gap-8">

          {/* Ai Search Button */}
            <div className="flex justify-center items-center bg-gradient-to-r from-blue-500 to-yellow-500 rounded-full p-0.5 pb-1 px-1 ">
                  <button 
                  onClick={toogleDrawer} 
                  disabled={""}  
                  className=" w-full text-blue-500  shadow-md shadow-gray-500  py-2 px-8 text-[13px] font-semibold tracking-wider  active:bg-gray-300 cursor-pointer flex items-center justify-center gap-1  bg-gray-200 rounded-full ">
                      <i class="ri-sparkling-2-fill"></i>AI Search
                      </button>

                </div>
      {/* Navigation Links */}
      <div onClick={()=>{
        window.location.href ="/account/recruiter/profile"
        }} className="flex gap-2 justify-center items-center border  cursor-pointer  px-2 py-1 rounded-full border-slate-400 text-slate-600 bg-slate-100 shadow-md shadow-gray-400">
        
        <div className="flex items-center relative justify-center rounded-full h-8 w-8 bg-slate-500 text-white">
          <i className="ri-user-line"></i>
          <div className="absolute bottom-0 right-0">
            <InternetStatus/>

          </div>
        </div>
        

        <div className="text-[12px] flex   ">
            <span className="font-semibold text-black capitalize">{loggedInUser?.recruiterName? loggedInUser.recruiterName: "loading..."}</span> &ensp; | &ensp;
            <span className="text-[12px] text-blue-600 "><i className="ri-database-2-fill"></i> {loggedInUser?.limit? `${totalSeenCV}/${loggedInUser.limit}`: loggedInUser.recruiter?.limit? `${totalSeenCV}/${loggedInUser.recruiter.limit}`: "0"}</span>
        </div>
          <div className="text-xl text-black">
            <i className="ri-arrow-right-wide-fill"></i>
          </div>
      </div>



     
        
      </div>

         <Drawer
          title="AI Search"
          placement="right"
          onClose={toogleDrawer}
          open={isDrawOpen}
          width={400}
          className="relative"
        >
          <div
      className="flex flex-col pb-20 gap-4 h-[74vh] overflow-y-auto"
      style={{ scrollbarWidth: "none" }}
      >
        {chatHistory.length === 0 ? (
          <p className="text-gray-500">Ask something!</p>
        ) : (
          chatHistory.map((chat, index) => (
            <React.Fragment key={index}>
              {/* User prompt */}
              <div className="bg-gray-300 px-4 py-2 rounded-lg shadow self-end max-w-xs">
                <p className="text-gray-800">{chat.user}</p>
              </div>

              {/* AI response */}
              <div className="bg-gray-100 px-4 py-2 rounded-lg shadow max-w-xs">
                <p className="text-gray-800">{chat.displayedText || "responding..."}</p>
              </div>
            </React.Fragment>
          ))
        )}

        {/* invisible div used to scroll into view */}
        <div ref={chatEndRef} />
      </div>



          <div className="flex flex-col absolute gap-2 py-2 border border-gray-200 bottom-0 left-0 w-full px-2 ">
            <TextArea 
            autoSize={{ minRows: 2, maxRows: 5 }}
            onChange={(e)=> {setuserPrompt(e.target.value)} }
            onKeyDown={(e) => handleEnterKey(e, 'Enter')}
            value={userPrompt}
            placeholder="Make search with AI" 
            className=" textArea bg-zinc-400 rounded-none  "
            style={{resize: 'none', border:'none', outline:'none', }}
            />
            <div className="flex gap-2 items-center justify-between bg-white px-2 py-1">
              <button onClick={toogleAutoSearch} className={` text-[12px] tracking-wide px-4 py-2 rounded-3xl flex items-center justify-center gap-3 ${isAutoSearchSelected? "shadow bg-gray-400 text-slate-100 ":"bg-gray-200 text-slate-500"} 
              `}>
                Create auto search {isAutoSearchSelected? <i className="ri-checkbox-circle-fill"></i> : <i className="ri-checkbox-blank-circle-line"></i>}
                </button>
              <button  onClick={handleSubmit} className={` flex items-center justify-center h-12 w-12 text-xl bg-zinc-800 rounded-full text-white `}>{loading ? (<SquareLoader color="#fefefe" size={20} />) : <i className="ri-arrow-up-line"></i>}</button>
            </div>
            </div>
            
          </Drawer>
    </nav>
  );
}
