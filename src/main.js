import './style.css'
import Chart from 'chart.js/auto'
import * as XLSX from 'xlsx'

const app = document.querySelector('#app')

app.innerHTML = `
<div class="container">
  <h2>🎓 ระบบคำนวณเกรด</h2>
 <button id="themeToggle">🌙 Dark Mode</button>

  <input type="text" id="name" placeholder="ชื่อนักเรียน">
  <input type="number" id="s1" placeholder="คะแนนเก็บ">
  <input type="number" id="s2" placeholder="กลางภาค">
  <input type="number" id="s3" placeholder="ปลายภาค">

  <button id="addBtn">คำนวณและบันทึก</button>

  <hr>

  <input type="file" id="excelFile" accept=".xlsx,.xls">
  <button id="importBtn">📥 นำเข้าจาก Excel</button>

  <h3>📋 ประวัติการคำนวนเกรด</h3>
  <table>
    <thead>
      <tr>
        <th>ชื่อ</th>
        <th>คะแนนรวม</th>
        <th>เกรด</th>
        <th>ลบ</th>
      </tr>
    </thead>
    <tbody id="list"></tbody>
  </table>

  <button id="clearAll">ล้างประวัติทั้งหมด</button>

  <h3>📊 กราฟสรุปเกรด</h3>
  <canvas id="chart"></canvas>
</div>
`

let students = JSON.parse(localStorage.getItem("students")) || []
let chart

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
  const list = document.getElementById("list")
  list.innerHTML = ""

  students.forEach((s,index)=>{
    list.innerHTML += `
      <tr>
        <td>${s.name}</td>
        <td>${s.total}</td>
        <td>${s.grade}</td>
        <td><button onclick="deleteStudent(${index})">ลบ</button></td>
      </tr>
    `
  })

  updateChart()
}

function updateChart(){

  const count = {
    "1":0,"1.5":0,"2":0,"2.5":0,
    "3":0,"3.5":0,"4":0,"ไม่ผ่าน":0
  }

  students.forEach(s => {
    if(count[s.grade] !== undefined){
      count[s.grade]++
    }
  })

  const gradeOrder = ["4","3.5","3","2.5","2","1.5","1","ไม่ผ่าน"]
  
  if(chart) chart.destroy()

  chart = new Chart(document.getElementById("chart"),{
    type:'bar',
    data:{
      labels: gradeOrder,
      datasets:[{
        label:'จำนวนคน',
        data: gradeOrder.map(g => count[g])
      }]
    }
  })
}


function clearForm(){
  document.getElementById("name").value=""
  document.getElementById("s1").value=""
  document.getElementById("s2").value=""
  document.getElementById("s3").value=""
}

window.deleteStudent = function(index){
  students.splice(index,1)
  localStorage.setItem("students",JSON.stringify(students))
  render()
}

document.getElementById("addBtn").addEventListener("click",()=>{
  const name = document.getElementById("name").value
  const s1 = parseFloat(document.getElementById("s1").value)||0
  const s2 = parseFloat(document.getElementById("s2").value)||0
  const s3 = parseFloat(document.getElementById("s3").value)||0

  if(!name) return alert("กรุณากรอกชื่อ")

  const total = s1+s2+s3
  const grade = calculateGrade(total)

  students.push({name,total,grade})
  localStorage.setItem("students",JSON.stringify(students))

  render()
  clearForm()
})

document.getElementById("clearAll").addEventListener("click",()=>{
  if(confirm("ต้องการล้างประวัติทั้งหมดหรือไม่?")){
    students=[]
    localStorage.removeItem("students")
    render()
  }
})

function setupImport(){
  const importBtn = document.getElementById("importBtn")

  importBtn.addEventListener("click", () => {
    const fileInput = document.getElementById("excelFile")
    const file = fileInput.files[0]

    if (!file) return alert("กรุณาเลือกไฟล์ Excel")

    const reader = new FileReader()

    reader.onload = (e) => {
      const data = new Uint8Array(e.target.result)
      const workbook = XLSX.read(data, { type: 'array' })

      const sheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[sheetName]

      const rawData = XLSX.utils.sheet_to_json(worksheet, { header: 1 })

      if(rawData.length <= 1){
        alert("ไม่พบข้อมูลในไฟล์")
        return
      }

      // เริ่มอ่านตั้งแต่แถวที่ 2 (ข้ามหัวตาราง)
      for(let i = 1; i < rawData.length; i++){
        const row = rawData[i]

        const name = row[0]            // คอลัมน์แรก = ชื่อ
        const total = parseFloat(row[row.length - 1]) || 0  // 👈 เอาคอลัมน์สุดท้าย

        if(!name) continue

        const grade = calculateGrade(total)

        students.push({ name, total, grade })
      }

      localStorage.setItem("students", JSON.stringify(students))
      render()
      alert("นำเข้าคะแนนรวมสำเร็จ ✅")
    }

    reader.readAsArrayBuffer(file)
  })
}
function setupTheme(){
  const toggleBtn = document.getElementById("themeToggle")

  const savedTheme = localStorage.getItem("theme") || "light"
  document.body.classList.add(savedTheme)
  updateThemeButton(savedTheme)

  toggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark")
    document.body.classList.toggle("light")

    const currentTheme = document.body.classList.contains("dark")
      ? "dark"
      : "light"

    localStorage.setItem("theme", currentTheme)
    updateThemeButton(currentTheme)
  })
}

function updateThemeButton(theme){
  const toggleBtn = document.getElementById("themeToggle")
  toggleBtn.textContent =
    theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode"
}

render()
setupImport()
setupTheme()
