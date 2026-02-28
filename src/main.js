import { supabase } from '../lib/supabase'
import './style.css'
import Chart from 'chart.js/auto'
import * as XLSX from 'xlsx'

const app = document.querySelector('#app')

// ===== LOGIN EFFECT ADD-ON =====
const loginStyle = document.createElement("style")
loginStyle.innerHTML = `
@keyframes floatLogin {
  0% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
  100% { transform: translateY(0px); }
}
`
document.head.appendChild(loginStyle)

// ================= USER LOGIN =================
// ================= USER LOGIN (เพิ่มหลาย user) =================
const USERS = [
  { username: "Patcha", password: "1234" },
  { username: "Admin", password: "admin123" },
  { username: "Teacher", password: "teacher123" }
]
function showAddUser(){
  app.innerHTML = `
    <div class="add-user-box">
      <h2>➕ เพิ่มผู้ใช้งานใหม่</h2>
      <input type="text" id="newUser" placeholder="Username">
      <input type="password" id="newPass" placeholder="Password">
      <button id="saveUserBtn">บันทึกผู้ใช้งาน</button>
      <p id="addUserMsg"></p>
      <p id="backLogin" style="cursor:pointer;color:blue">
        ← กลับหน้า Login
      </p>
    </div>
  `

  document.getElementById("saveUserBtn")
  .addEventListener("click",()=>{

    const u = document.getElementById("newUser").value.trim()
    const p = document.getElementById("newPass").value.trim()

    if(!u || !p){
      document.getElementById("addUserMsg").innerText =
        "กรุณากรอกข้อมูลให้ครบ"
      return
    }

    const exists = USERS.find(user=> user.username === u)

    if(exists){
      document.getElementById("addUserMsg").innerText =
        "Username นี้มีอยู่แล้ว"
      return
    }

    USERS.push({ username:u, password:p })

    localStorage.setItem("users", JSON.stringify(USERS))

    document.getElementById("addUserMsg").innerText =
      "เพิ่มผู้ใช้งานสำเร็จ ✅"
  })

  document.getElementById("backLogin")
  .addEventListener("click",showLogin)
}
const isLoggedIn = localStorage.getItem("isLoggedIn") === "true"
const currentUser = localStorage.getItem("currentUser") || "ไม่ทราบชื่อ"

if(!isLoggedIn){
  showLogin()
}else{
  showApp()
}
// ================= LOGIN PAGE =================
function showLogin(){
  app.innerHTML = `
    <div class="login-box">
      <h2>🔐 Login</h2>
      <input type="text" id="loginUser" placeholder="Username">
      <input type="password" id="loginPass" placeholder="Password">
      <button id="loginBtn">เข้าสู่ระบบ</button>
      <p id="loginError" style="color:red;"></p>
      <p id="goAddUser" style="cursor:pointer;color:blue">
  ➕ เพิ่มผู้ใช้งานใหม่
</p>
    </div>
  `

  // ===== เพิ่มความสวย (ADD ONLY) =====
  const box = document.querySelector(".login-box")
  

  box.style.animation = "floatLogin 3s ease-in-out infinite"
  box.style.borderRadius = "20px"
  box.style.padding = "30px"
  box.style.background = "linear-gradient(135deg,#89f7fe,#66a6ff)"
  box.style.boxShadow = "0 15px 30px rgba(0,0,0,0.2)"
  box.style.textAlign = "center"
  box.style.width = "320px"
  box.style.margin = "100px auto"

  const inputs = box.querySelectorAll("input")
  inputs.forEach(input=>{
    input.style.margin="8px 0"
    input.style.padding="10px"
    input.style.borderRadius="10px"
    input.style.border="none"
    input.style.width="90%"
  })

  const btn = document.getElementById("loginBtn")
  btn.style.marginTop="10px"
  btn.style.padding="10px"
  btn.style.border="none"
  btn.style.borderRadius="10px"
  btn.style.background="#ffffff"
  btn.style.cursor="pointer"
  btn.style.fontWeight="bold"

  btn.addEventListener("mouseover",()=>{
    btn.style.background="#e0e0e0"
  })
  btn.addEventListener("mouseout",()=>{
    btn.style.background="#ffffff"
  })
  document.getElementById("goAddUser")
  .addEventListener("click", showAddUser)

  // ปุ่มแสดง/ซ่อนรหัสผ่าน
  const toggle = document.createElement("div")
  toggle.innerHTML = "👁 แสดง / ซ่อน รหัสผ่าน"
  toggle.style.cursor = "pointer"
  toggle.style.fontSize = "12px"
  toggle.style.margin = "5px 0"
  document.getElementById("loginPass").after(toggle)

  toggle.addEventListener("click",()=>{
    const passInput = document.getElementById("loginPass")
    passInput.type = passInput.type === "password" ? "text" : "password"
  })

  // กด Enter เพื่อ Login
  document.getElementById("loginPass").addEventListener("keypress",(e)=>{
    if(e.key === "Enter"){
      btn.click()
    }
  })

  // ===== ระบบ Login เดิม =====
  btn.addEventListener("click",()=>{
    const u = document.getElementById("loginUser").value
    const p = document.getElementById("loginPass").value

const foundUser = USERS.find(user =>
  user.username === u && user.password === p
)

if(foundUser){
  localStorage.setItem("isLoggedIn","true")
  localStorage.setItem("currentUser", foundUser.username) 
  location.reload()
}else{
      document.getElementById("loginError").innerText="❌ Username หรือ Password ไม่ถูกต้อง"
    }
  })
}

// ================= MAIN APP =================
function showApp(){

app.innerHTML = `
<div class="container">
  <h2>🎓 CALCULATE GRADE</h2>
  <div class="user-display">
  👤 ผู้ใช้งาน: <strong>${currentUser}</strong>
  </div>
  <button id="logoutBtn">🚪 Logout</button>
  <button id="themeToggle">🌙 Dark Mode</button>

  <input type="text" id="name" placeholder="ชื่อนักเรียน">
  <input type="number" id="s1" placeholder="คะแนนเก็บ">
  <input type="number" id="s2" placeholder="กลางภาค">
  <input type="number" id="s3" placeholder="ปลายภาค">
  <button id="addBtn">คำนวณ</button>

  <hr>

  <input type="file" id="excelFile" accept=".xlsx,.xls">
  <button id="importBtn">📥 นำเข้าจาก Excel</button>

  <hr>

  <input type="text" id="searchInput" placeholder="🔍 ค้นหาชื่อ">

  <h3 id="summary">📊 จำนวนนักเรียน: 0 คน</h3>

  <table>
    <thead>
      <tr>
        <th>ลำดับ</th>
        <th>ชื่อ</th>
        <th>คะแนนเก็บ</th>
        <th>กลางภาค</th>
        <th>ปลายภาค</th>
        <th>คะแนนรวม</th>
        <th>เกรด</th>
        <th>ลบ</th>
      </tr>
    </thead>
    <tbody id="list"></tbody>
  </table>

  <button id="clearAll">ลบข้อมูลทั้งหมด</button>

  <h3>📊 กราฟสรุปเกรด</h3>
  <canvas id="chart"></canvas>
</div>
`

// logout
document.getElementById("logoutBtn").addEventListener("click",()=>{
  localStorage.removeItem("isLoggedIn")
  location.reload()
})

// ===== ที่เหลือคือระบบเดิมคุณทั้งหมด =====
}

// ================== ระบบเดิมของคุณ ==================
let students = []

async function loadStudents(){
  const { data, error } = await supabase
    .from("students")
    .select("*")
    .order("number", { ascending: true })

  if(error){
    console.log(error)
    return
  }

  students = data
  render()   // ✅ เพิ่มบรรทัดนี้
}
let chart

function roundScore(num){
  return Math.floor(num + 0.5)
}

function calculateGrade(total){
  if(total>=80) return "4"
  if(total>=75) return "3.5"
  if(total>=70) return "3"
  if(total>=65) return "2.5"
  if(total>=60) return "2"
  if(total>=55) return "1.5"
  if(total>=50) return "1"
  return "ไม่ผ่าน"
}

function render(){
  const keyword = document.getElementById("searchInput")?.value.trim()
  const list = document.getElementById("list")
  list.innerHTML = ""

  students.sort((a,b)=>(a.number || 0)-(b.number || 0))

  let filtered = students

  if(keyword){
    if(keyword.includes("-")){
      const [start,end] = keyword.split("-")
      filtered = students.filter(s=>{
        const firstChar = s.name.charAt(0)
        return firstChar >= start && firstChar <= end
      })
    }else{
      filtered = students.filter(s=>s.name.startsWith(keyword))
    }
  }

  filtered.forEach((s)=>{
    list.innerHTML += `
      <tr ${s.total < 50 ? 'style="background:#ffcccc;"' : ""}>
        <td>${s.number || ""}</td>
        <td>${s.name}</td>
        <td>${s.s1}</td>
        <td>${s.s2}</td>
        <td>${s.s3}</td>
        <td>${s.total}</td>
        <td>${s.grade}</td>
        <td><button onclick="deleteStudent(${s.number})">ลบ</button></td>
      </tr>
    `
  })

  document.getElementById("summary").innerHTML =
    `📊 จำนวนนักเรียนที่แสดง: ${filtered.length} คน`

  updateChart()
}

function updateChart(){
  const count = {"4":0,"3.5":0,"3":0,"2.5":0,"2":0,"1.5":0,"1":0,"ไม่ผ่าน":0}
  students.forEach(s=>{ if(count[s.grade]!==undefined) count[s.grade]++ })
  const gradeOrder=["4","3.5","3","2.5","2","1.5","1","ไม่ผ่าน"]

  if(chart) chart.destroy()

  chart=new Chart(document.getElementById("chart"),{
    type:'bar',
    data:{
      labels:gradeOrder,
      datasets:[{
        label:'จำนวนคน',
        data:gradeOrder.map(g=>count[g])
      }]
    }
  })
}

window.deleteStudent = async function(number){

  if(!confirm("ต้องการลบข้อมูลนี้หรือไม่?")) return

  const { error } = await supabase
    .from("students")
    .delete()
    .eq("number", number)

  if(error){
    console.log(error)
    alert("ลบไม่สำเร็จ ❌")
    return
  }

  alert("ลบสำเร็จ ✅")
  loadStudents()   // โหลดข้อมูลใหม่จาก Supabase
}

document.getElementById("addBtn").addEventListener("click", async ()=>{
  const name=document.getElementById("name").value
  const s1=roundScore(parseFloat(document.getElementById("s1").value)||0)
  const s2=roundScore(parseFloat(document.getElementById("s2").value)||0)
  const s3=roundScore(parseFloat(document.getElementById("s3").value)||0)

  if(!name) return alert("กรุณากรอกชื่อ")

  const total=roundScore(s1+s2+s3)
  const grade=calculateGrade(total)

  const nextNumber = students.length>0
    ? Math.max(...students.map(s=>s.number||0)) + 1
    : 1

  const { error } = await supabase
  .from("students")
  .insert([
    { number: nextNumber, name, s1, s2, s3, total, grade }
  ])

if (error) {
  console.log(error)
  alert("บันทึกไม่สำเร็จ ❌")
  return
}

alert("บันทึกสำเร็จ ✅")
loadStudents()   // โหลดข้อมูลใหม่จาก Supabase
})

document.getElementById("clearAll").addEventListener("click", async ()=>{

  if(!confirm("ต้องการลบข้อมูลทั้งหมดหรือไม่?")) return

  const { error } = await supabase
    .from("students")
    .delete()
    .neq("number", 0)   // ลบทั้งหมด

  if(error){
    console.log(error)
    alert("ลบไม่สำเร็จ ❌")
    return
  }

  alert("ลบทั้งหมดสำเร็จ ✅")
  loadStudents()
})

/// ================= IMPORT EXCEL (FIX 100%) =================
document.getElementById("importBtn").addEventListener("click", async () => {

  const fileInput = document.getElementById("excelFile")

  if (!fileInput.files.length) {
    alert("กรุณาเลือกไฟล์ Excel ก่อน")
    return
  }

  const file = fileInput.files[0]
  const reader = new FileReader()

  reader.onload = async function (e) {

    const data = new Uint8Array(e.target.result)
    const workbook = XLSX.read(data, { type: "array" })
    const sheet = workbook.Sheets[workbook.SheetNames[0]]
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 })

    let importData = []

    for (let i = 1; i < rows.length; i++) {

      const row = rows[i]
      if (!row || !row[1]) continue   // ต้องมีชื่อ

      const number = parseInt(row[0])   // 🔥 แก้ตรงนี้ให้เป็น int
      const name = row[1]?.toString().trim() || ""
      const s1 = roundScore(parseFloat(row[2]) || 0)
      const s2 = roundScore(parseFloat(row[3]) || 0)
      const s3 = roundScore(parseFloat(row[4]) || 0)
      const total = roundScore(s1 + s2 + s3)
      const grade = calculateGrade(total)

      importData.push({
        number,
        name,
        s1,
        s2,
        s3,
        total,
        grade
      })
    }

    if (importData.length === 0) {
      alert("ไม่พบข้อมูลในไฟล์")
      return
    }
    console.log(importData)
    await supabase
  .from("students")
  .insert(importData)

reader.onload = async function () {
  const data = JSON.parse(reader.result)

  const { error } = await supabase
    .from("students")
    .insert(data)

  if (error) {
    console.error("Insert error:", error)
  } else {
    console.log("Import success")
  }
}

    alert("นำเข้าสำเร็จ ✅")
    fileInput.value = ""
    loadStudents()
  }

  reader.readAsArrayBuffer(file)
})
document.getElementById("searchInput").addEventListener("input",render)

const savedTheme=localStorage.getItem("theme")||"light"
document.body.classList.add(savedTheme)

document.getElementById("themeToggle").addEventListener("click",()=>{
  document.body.classList.toggle("dark")
  document.body.classList.toggle("light")

  const current=document.body.classList.contains("dark")?"dark":"light"
  localStorage.setItem("theme",current)

  document.getElementById("themeToggle").textContent=
    current==="dark"?"☀️ Light Mode":"🌙 Dark Mode"
})

render()

 // ===== END showApp =====