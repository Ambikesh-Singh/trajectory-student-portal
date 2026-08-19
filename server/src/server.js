import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import PDFDocument from "pdfkit";

const __filename=fileURLToPath(import.meta.url);
const __dirname=path.dirname(__filename);
const DATA_DIR=path.join(__dirname,"..","data");
const DATA_FILE=path.join(DATA_DIR,"db.json");
const UPLOAD_DIR=path.join(__dirname,"..","uploads");
fs.mkdirSync(DATA_DIR,{recursive:true}); fs.mkdirSync(UPLOAD_DIR,{recursive:true});
const app=express(); const PORT=5000; const JWT_SECRET=process.env.JWT_SECRET||"trajectory-local-secret";
app.use(cors({origin:"http://localhost:5173"})); app.use(express.json({limit:"2mb"})); app.use("/uploads",express.static(UPLOAD_DIR));
const upload=multer({dest:UPLOAD_DIR});
const seed={
 users:[
  {id:1,email:"student@trajectory.local",passwordHash:"",role:"STUDENT",name:"Demo Student"},
  {id:2,email:"faculty@trajectory.local",passwordHash:"",role:"FACULTY",name:"Dr. Priya Sharma"},
  {id:3,email:"admin@trajectory.local",passwordHash:"",role:"ADMIN",name:"System Admin"}],
 students:[{id:1,userId:1,name:"Demo Student",rollNumber:"TRJ001",enrollmentNumber:"ENR-TRJ-001",branch:"Computer Science Engineering",semester:3,section:"CSE-3A",email:"student@trajectory.local",phone:"+91 9000000000"}],
 faculty:[{id:1,userId:2,name:"Dr. Priya Sharma",employeeId:"FAC001",department:"Computer Science",email:"faculty@trajectory.local"}],
 semesters:[{id:1,number:3,academicYear:"2026-27"}],
 courses:[
  {id:1,code:"CS301",name:"Data Structures Using C++",credits:4,semesterId:1,facultyId:1},
  {id:2,code:"CS302",name:"Object Oriented Programming",credits:4,semesterId:1,facultyId:1},
  {id:3,code:"MA301",name:"Applied Mathematics",credits:4,semesterId:1,facultyId:1},
  {id:4,code:"EC301",name:"Digital Electronics",credits:3,semesterId:1,facultyId:1},
  {id:5,code:"HU301",name:"Professional Communication",credits:2,semesterId:1,facultyId:1}],
 enrollments:[1,2,3,4,5].map((id)=>({id,studentId:1,courseId:id,semesterId:1})),
 attendance:[
  [1,1,"PRESENT"],[2,1,"PRESENT"],[3,1,"PRESENT"],[4,2,"PRESENT"],[5,2,"ABSENT"],[6,2,"PRESENT"],[7,3,"PRESENT"],[8,3,"PRESENT"],[9,3,"PRESENT"],[10,4,"ABSENT"],[11,4,"PRESENT"],[12,4,"PRESENT"],[13,5,"PRESENT"],[14,5,"PRESENT"],[15,5,"PRESENT"]].map(([id,courseId,status])=>({id,studentId:1,courseId,date:"2026-08-20",status})),
 grades:[
  [1,1,"ST1",14,15],[2,1,"ST2",13,15],[3,1,"ENDTERM",34,40],[4,2,"ST1",13,15],[5,2,"ST2",12,15],[6,2,"ENDTERM",32,40],[7,3,"ST1",12,15],[8,3,"ST2",14,15],[9,3,"ENDTERM",38,40],[10,4,"ST1",11,15],[11,4,"ST2",13,15],[12,4,"ENDTERM",32,40],[13,5,"ST1",14,15],[14,5,"ST2",14,15],[15,5,"ENDTERM",36,40]].map(([id,courseId,examType,marks,maxMarks])=>({id,studentId:1,courseId,examType,marks,maxMarks})),
 assignments:[{id:1,courseId:1,title:"Assignment 1 — Linked Lists",description:"Implement linked list operations.",dueDate:"2026-08-24",maxMarks:20},{id:2,courseId:3,title:"Laplace Transform Worksheet",description:"Solve the assigned transform problems.",dueDate:"2026-08-22",maxMarks:20},{id:3,courseId:4,title:"Digital Logic Lab File",description:"Upload the lab record.",dueDate:"2026-08-28",maxMarks:10}],
 submissions:[{id:1,assignmentId:1,studentId:1,status:"PENDING",marks:null,fileUrl:null},{id:2,assignmentId:2,studentId:1,status:"SUBMITTED",marks:null,fileUrl:null},{id:3,assignmentId:3,studentId:1,status:"GRADED",marks:9,fileUrl:null}],
 exams:[{id:1,semesterId:1,name:"ST2 — Data Structures",type:"INTERNAL",date:"2026-09-05",startTime:"11:00",endTime:"12:00",room:"A-204"},{id:2,semesterId:1,name:"ST2 — Mathematics",type:"INTERNAL",date:"2026-09-08",startTime:"11:00",endTime:"12:00",room:"B-102"},{id:3,semesterId:1,name:"End Term — CSE",type:"ENDTERM",date:"2026-11-10",startTime:"11:00",endTime:"13:00",room:"Main Block"}],
 schedules:[{id:1,courseId:1,day:"Monday",startTime:"09:00",endTime:"10:00",room:"A-204"},{id:2,courseId:3,day:"Monday",startTime:"11:00",endTime:"12:00",room:"B-102"},{id:3,courseId:4,day:"Tuesday",startTime:"14:00",endTime:"16:00",room:"Lab 03"},{id:4,courseId:2,day:"Wednesday",startTime:"10:00",endTime:"11:00",room:"A-206"},{id:5,courseId:5,day:"Thursday",startTime:"13:00",endTime:"14:00",room:"C-101"}],
 notices:[{id:1,title:"Mid-semester schedule published",content:"ST2 timetable is now available in Examinations.",priority:"HIGH",createdAt:"2026-08-18"},{id:2,title:"Assignment submission reminder",content:"Submit pending assignments before deadlines.",priority:"NORMAL",createdAt:"2026-08-19"}],
 studySessions:[{id:1,studentId:1,minutes:90,subject:"DSA",startedAt:"2026-08-18T17:00:00"},{id:2,studentId:1,minutes:105,subject:"Maths",startedAt:"2026-08-19T18:00:00"},{id:3,studentId:1,minutes:118,subject:"Electronics",startedAt:"2026-08-20T16:00:00"}],
 notifications:[{id:1,userId:1,title:"Attendance reminder",message:"Digital Electronics is close to 75%.",read:false,createdAt:"2026-08-20"}]
};
async function ensureDb(){if(!fs.existsSync(DATA_FILE)){for(const u of seed.users){const p=u.role==="STUDENT"?"student123":u.role==="FACULTY"?"faculty123":"admin123";u.passwordHash=await bcrypt.hash(p,10)}fs.writeFileSync(DATA_FILE,JSON.stringify(seed,null,2));}}
const db=()=>JSON.parse(fs.readFileSync(DATA_FILE,"utf8")); const save=(x)=>fs.writeFileSync(DATA_FILE,JSON.stringify(x,null,2)); const id=(a)=>a.length?Math.max(...a.map(x=>+x.id))+1:1;
const auth=(req,res,next)=>{const h=req.headers.authorization||""; if(!h.startsWith("Bearer "))return res.status(401).json({message:"Authentication required"});try{req.user=jwt.verify(h.slice(7),JWT_SECRET);next()}catch{res.status(401).json({message:"Invalid or expired token"})}};
const role=(...r)=>(req,res,next)=>r.includes(req.user.role)?next():res.status(403).json({message:"Insufficient permissions"});
const sign=(u)=>jwt.sign({id:u.id,email:u.email,role:u.role,name:u.name},JWT_SECRET,{expiresIn:"8h"});
const courseName=(d,id)=>d.courses.find(c=>c.id===id)?.name||"Unknown";
function attendance(d,sid){const rows=d.attendance.filter(a=>a.studentId===sid), total=rows.length,present=rows.filter(a=>a.status!=="ABSENT").length;const overall=total?Math.round(present/total*1000)/10:0;const by=d.courses.map(c=>{const r=rows.filter(a=>a.courseId===c.id),t=r.length,p=r.filter(a=>a.status!=="ABSENT").length,pc=t?Math.round(p/t*1000)/10:0;let canMiss=0;while(p/(t+canMiss+1)>=.75)canMiss++;return{courseId:c.id,code:c.code,name:c.name,total:t,present:p,absent:t-p,percentage:pc,canMiss}}).filter(x=>x.total);return{overall,total,present,byCourse:by}}
const letter=(p)=>p>=90?"A+":p>=80?"A":p>=70?"B+":p>=60?"B":p>=50?"C":p>=40?"D":"F";
function grades(d,sid){const rows=d.grades.filter(g=>g.studentId===sid);const cs=d.courses.map(c=>{const r=rows.filter(g=>g.courseId===c.id),m=r.reduce((s,x)=>s+x.marks,0),mx=r.reduce((s,x)=>s+x.maxMarks,0),p=mx?Math.round(m/mx*1000)/10:0;return{courseId:c.id,code:c.code,name:c.name,credits:c.credits,marks:m,maxMarks:mx,percentage:p,grade:letter(p)}}).filter(x=>x.maxMarks);const cr=cs.reduce((s,x)=>s+x.credits,0),sg=cr?Math.round(cs.reduce((s,x)=>s+(x.percentage/10)*x.credits,0)/cr*100)/100:0;return{sgpa:sg,cgpa:sg,courses:cs}}

app.get("/",(_q,res)=>res.json({message:"Trajectory API is running",status:"success"}));
app.get("/api/health",(_q,res)=>res.json({status:"healthy",service:"trajectory-backend"}));
app.post("/api/auth/login",async(req,res)=>{const d=db(),u=d.users.find(x=>x.email.toLowerCase()===String(req.body.email||"").toLowerCase());if(!u||!(await bcrypt.compare(req.body.password||"",u.passwordHash)))return res.status(401).json({message:"Invalid credentials"});res.json({token:sign(u),user:{id:u.id,email:u.email,role:u.role,name:u.name}})});
app.get("/api/auth/me",auth,(req,res)=>res.json({user:req.user}));
app.get("/api/dashboard",auth,(req,res)=>{const d=db();if(req.user.role!=="STUDENT")return res.json({role:req.user.role,cards:{students:d.students.length,faculty:d.faculty.length,courses:d.courses.length,notices:d.notices.length}});const s=d.students.find(x=>x.userId===req.user.id),a=attendance(d,s.id),g=grades(d,s.id),pending=d.submissions.filter(x=>x.studentId===s.id&&["PENDING","LATE"].includes(x.status)).length,minutes=d.studySessions.filter(x=>x.studentId===s.id).reduce((n,x)=>n+x.minutes,0);res.json({student:s,attendance:a,grades:g,study:{minutes,hours:Math.round(minutes/60*10)/10,score:Math.min(100,Math.round(minutes/3))},assignments:{pending},nextExam:d.exams[0]||null,notices:d.notices.slice().reverse().slice(0,5),notifications:d.notifications.filter(x=>x.userId===req.user.id).slice().reverse()})});
app.get("/api/attendance",auth,(req,res)=>{const d=db(),s=req.user.role==="STUDENT"?d.students.find(x=>x.userId===req.user.id):d.students.find(x=>x.id===+(req.query.studentId||1));res.json(attendance(d,s.id))});
app.post("/api/attendance",auth,role("FACULTY","ADMIN"),(req,res)=>{const d=db(),r={id:id(d.attendance),studentId:+req.body.studentId,courseId:+req.body.courseId,date:req.body.date||new Date().toISOString().slice(0,10),status:req.body.status||"PRESENT"};d.attendance.push(r);save(d);res.status(201).json(r)});
app.get("/api/grades",auth,(req,res)=>{const d=db(),s=req.user.role==="STUDENT"?d.students.find(x=>x.userId===req.user.id):d.students.find(x=>x.id===+(req.query.studentId||1));res.json(grades(d,s.id))});
app.post("/api/grades",auth,role("FACULTY","ADMIN"),(req,res)=>{const d=db(),r={id:id(d.grades),studentId:+req.body.studentId,courseId:+req.body.courseId,examType:req.body.examType||"ST1",marks:+req.body.marks,maxMarks:+req.body.maxMarks};d.grades.push(r);save(d);res.status(201).json(r)});
app.get("/api/courses",auth,(_q,res)=>{const d=db();res.json(d.courses.map(c=>({...c,faculty:d.faculty.find(f=>f.id===c.facultyId)?.name||"Unassigned"})))});
app.post("/api/courses",auth,role("ADMIN"),(req,res)=>{const d=db(),r={id:id(d.courses),code:String(req.body.code).toUpperCase(),name:req.body.name,credits:+(req.body.credits||3),semesterId:+(req.body.semesterId||1),facultyId:req.body.facultyId?+req.body.facultyId:null};d.courses.push(r);save(d);res.status(201).json(r)});
app.get("/api/schedule",auth,(_q,res)=>{const d=db();res.json(d.schedules.map(s=>({...s,courseName:courseName(d,s.courseId),code:d.courses.find(c=>c.id===s.courseId)?.code})))});
app.get("/api/assignments",auth,(req,res)=>{const d=db(),s=req.user.role==="STUDENT"?d.students.find(x=>x.userId===req.user.id):d.students.find(x=>x.id===+(req.query.studentId||1));res.json(d.assignments.map(a=>({...a,courseName:courseName(d,a.courseId),submission:d.submissions.find(x=>x.assignmentId===a.id&&x.studentId===s.id)||null})))});
app.post("/api/assignments",auth,role("FACULTY","ADMIN"),(req,res)=>{const d=db(),r={id:id(d.assignments),courseId:+req.body.courseId,title:req.body.title,description:req.body.description||"",dueDate:req.body.dueDate,maxMarks:+(req.body.maxMarks||20)};d.assignments.push(r);save(d);res.status(201).json(r)});
app.post("/api/assignments/:id/submit",auth,role("STUDENT"),upload.single("file"),(req,res)=>{const d=db(),s=d.students.find(x=>x.userId===req.user.id),a=+req.params.id;let r=d.submissions.find(x=>x.assignmentId===a&&x.studentId===s.id);if(!r){r={id:id(d.submissions),assignmentId:a,studentId:s.id,status:"SUBMITTED",marks:null,fileUrl:req.file?`/uploads/${req.file.filename}`:null};d.submissions.push(r)}else{r.status="SUBMITTED";if(req.file)r.fileUrl=`/uploads/${req.file.filename}`}save(d);res.json(r)});
app.get("/api/exams",auth,(_q,res)=>{const d=db();res.json(d.exams)});
app.get("/api/notices",auth,(_q,res)=>{const d=db();res.json(d.notices.slice().reverse())});
app.post("/api/notices",auth,role("FACULTY","ADMIN"),(req,res)=>{const d=db(),r={id:id(d.notices),title:req.body.title,content:req.body.content,priority:req.body.priority||"NORMAL",createdAt:new Date().toISOString().slice(0,10)};d.notices.push(r);save(d);res.status(201).json(r)});
app.get("/api/students",auth,role("FACULTY","ADMIN"),(_q,res)=>res.json(db().students));
app.post("/api/students",auth,role("ADMIN"),async(req,res)=>{const d=db();if(d.users.some(u=>u.email===req.body.email))return res.status(400).json({message:"Email already exists"});const uid=id(d.users),sid=id(d.students),p=req.body.password||"student123";d.users.push({id:uid,email:req.body.email,passwordHash:await bcrypt.hash(p,10),role:"STUDENT",name:req.body.name});const s={id:sid,userId:uid,name:req.body.name,rollNumber:req.body.rollNumber,enrollmentNumber:req.body.enrollmentNumber||null,branch:req.body.branch||"Computer Science Engineering",semester:+(req.body.semester||3),section:req.body.section||"",email:req.body.email,phone:req.body.phone||""};d.students.push(s);save(d);res.status(201).json(s)});
app.get("/api/study",auth,role("STUDENT"),(req,res)=>{const d=db(),s=d.students.find(x=>x.userId===req.user.id);res.json(d.studySessions.filter(x=>x.studentId===s.id).slice().reverse())});
app.post("/api/study",auth,role("STUDENT"),(req,res)=>{const d=db(),s=d.students.find(x=>x.userId===req.user.id),r={id:id(d.studySessions),studentId:s.id,minutes:+(req.body.minutes||25),subject:req.body.subject||"General",startedAt:new Date().toISOString()};d.studySessions.push(r);save(d);res.status(201).json(r)});
app.get("/api/notifications",auth,(req,res)=>res.json(db().notifications.filter(n=>n.userId===req.user.id).slice().reverse()));
app.patch("/api/notifications/:id/read",auth,(req,res)=>{const d=db(),n=d.notifications.find(x=>x.id===+req.params.id&&x.userId===req.user.id);if(!n)return res.status(404).json({message:"Not found"});n.read=true;save(d);res.json(n)});
app.post("/api/ai",auth,async(req,res)=>{if(req.user.role!=="STUDENT")return res.json({answer:"The academic assistant is currently optimized for students."});const d=db(),s=d.students.find(x=>x.userId===req.user.id),a=attendance(d,s.id),g=grades(d,s.id),q=String(req.body.question||"").toLowerCase();let answer;if(/skip|miss|bunk/.test(q)){const low=[...a.byCourse].sort((x,y)=>x.percentage-y.percentage)[0];answer=`Your lowest attendance is ${low.name} at ${low.percentage}%. You can safely miss about ${low.canMiss} more class(es) there while staying at or above 75%.`;}else if(/cgpa|sgpa|performance/.test(q)){answer=`Your current demo SGPA is ${g.sgpa}. Focus next on the subjects with the lowest percentages.`;}else if(/attendance/.test(q)){answer=`Your overall attendance is ${a.overall}%. ${a.overall>=75?"You are above the 75% target.":"You are below the 75% target."}`;}else{answer="Ask me about attendance, bunk calculations, SGPA/CGPA or study planning."}res.json({answer})});
app.get("/api/reports/student/:id/pdf",auth,(req,res)=>{const d=db(),s=d.students.find(x=>x.id===+req.params.id);if(!s)return res.status(404).end();if(req.user.role==="STUDENT"&&s.userId!==req.user.id)return res.status(403).end();const a=attendance(d,s.id),g=grades(d,s.id);res.setHeader("Content-Type","application/pdf");res.setHeader("Content-Disposition",`attachment; filename="${s.rollNumber}-academic-report.pdf"`);const doc=new PDFDocument({margin:50});doc.pipe(res);doc.fontSize(20).text("Trajectory Academic Report",{align:"center"});doc.moveDown();doc.fontSize(11).text(`Name: ${s.name}`).text(`Roll Number: ${s.rollNumber}`).text(`Branch: ${s.branch}`).text(`Semester: ${s.semester}`);doc.moveDown();doc.fontSize(15).text(`Overall Attendance: ${a.overall}%`);a.byCourse.forEach(x=>doc.fontSize(10).text(`${x.code} — ${x.name}: ${x.percentage}% (${x.present}/${x.total})`));doc.moveDown();doc.fontSize(15).text(`SGPA: ${g.sgpa}`);g.courses.forEach(x=>doc.fontSize(10).text(`${x.code} — ${x.name}: ${x.marks}/${x.maxMarks} (${x.percentage}%) — ${x.grade}`));doc.end()});
await ensureDb();
app.listen(PORT,()=>console.log(`Trajectory backend running on http://localhost:${PORT}`));
