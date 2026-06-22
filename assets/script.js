document.addEventListener('DOMContentLoaded', function(){
  const navToggle = document.getElementById('nav-toggle')
  const siteNav = document.getElementById('site-nav')

  navToggle.addEventListener('click', ()=>{
    siteNav.classList.toggle('mobile-open')
  })

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', function(e){
      const href = this.getAttribute('href')
      if(href.length>1){
        e.preventDefault()
        const el = document.querySelector(href)
        if(el) el.scrollIntoView({behavior:'smooth',block:'start'})
      }
    })
  })

  // Simple contact form handler
  const form = document.getElementById('contact-form')
  if(form){
    form.addEventListener('submit', function(e){
      e.preventDefault()
      const name = form.name.value.trim()
      const email = form.email.value.trim()
      if(!name || !email){
        alert('Silakan isi nama dan email.')
        return
      }
      alert('Terima kasih, pesan Anda telah terkirim (demo).')
      form.reset()
    })
  }
  
  // PPDB form handling (if present)
  const ppdbForm = document.getElementById('ppdb-form')
  const fileListEl = document.getElementById('file-list')
  const downloadBtn = document.getElementById('download-json')

  function readFilesAsBase64(files){
    const readers = []
    for(const f of files){
      readers.push(new Promise((res, rej)=>{
        const r = new FileReader()
        r.onload = ()=>res({name:f.name,type:f.type,size:f.size,data:r.result})
        r.onerror = ()=>rej(r.error)
        r.readAsDataURL(f)
      }))
    }
    return Promise.all(readers)
  }

  if(ppdbForm){
    const filesInput = document.getElementById('ppdb-files')

    filesInput.addEventListener('change', ()=>{
      const files = Array.from(filesInput.files || [])
      fileListEl.innerHTML = ''
      files.slice(0,5).forEach(f=>{
        const d = document.createElement('div')
        d.textContent = `${f.name} (${Math.round(f.size/1024)} KB)`
        fileListEl.appendChild(d)
      })
      if(files.length>5) {
        const note = document.createElement('div')
        note.style.color='crimson'
        note.textContent = 'Maks 5 file. File tambahan diabaikan.'
        fileListEl.appendChild(note)
      }
    })

    ppdbForm.addEventListener('submit', async function(e){
      e.preventDefault()
      const data = new FormData(ppdbForm)
      const required = ['nisn','fullname','birth_place','birth_date','gender','address','parent_name','phone']
      for(const k of required){
        if(!data.get(k) || String(data.get(k)).trim()===''){
          alert('Field wajib belum diisi: ' + k)
          return
        }
      }

      const files = (document.getElementById('ppdb-files').files) ? Array.from(document.getElementById('ppdb-files').files) : []
      const limited = files.slice(0,5)
      const filesData = await readFilesAsBase64(limited)

      // Generate registration number and status
      const existing = JSON.parse(localStorage.getItem('ppdb_submissions')||'[]')
      const seq = existing.length + 1
      const datePart = new Date().toISOString().slice(0,10).replace(/-/g,'')
      const regNumber = `PPDB-${datePart}-${String(seq).padStart(4,'0')}`

      const submission = {
        id: 'ppdb-' + Date.now(),
        regNumber,
        status: 'Pending',
        submittedAt: new Date().toISOString(),
        nisn: data.get('nisn'),
        fullname: data.get('fullname'),
        birth_place: data.get('birth_place'),
        birth_date: data.get('birth_date'),
        gender: data.get('gender'),
        religion: data.get('religion'),
        address: data.get('address'),
        parent_name: data.get('parent_name'),
        phone: data.get('phone'),
        school_origin: data.get('school_origin'),
        files: filesData
      }

      // Save to localStorage
      try{
        const existing = JSON.parse(localStorage.getItem('ppdb_submissions')||'[]')
        existing.push(submission)
        localStorage.setItem('ppdb_submissions', JSON.stringify(existing))
      }catch(err){
        console.error('Gagal menyimpan ke localStorage', err)
      }

      const msg = document.getElementById('ppdb-messages')
      msg.innerHTML = `Pendaftaran berhasil disimpan. Nomor pendaftaran Anda: <strong>${regNumber}</strong>. Status: <strong>Pending</strong>. Anda dapat mengunduh data JSON dari dashboard.`
      ppdbForm.reset()
      fileListEl.innerHTML = ''
    })

    if(downloadBtn){
      downloadBtn.addEventListener('click', ()=>{
        const items = JSON.parse(localStorage.getItem('ppdb_submissions')||'[]')
        if(!items.length){
          alert('Belum ada data pendaftaran tersimpan.')
          return
        }
        const blob = new Blob([JSON.stringify(items, null, 2)], {type:'application/json'})
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'ppdb-submissions.json'
        document.body.appendChild(a)
        a.click()
        a.remove()
        URL.revokeObjectURL(url)
      })
    }
  }

  // Dashboard scripts
  function initDashboard(){
    const students = JSON.parse(localStorage.getItem('ppdb_submissions')||'[]').length
    const teachers = JSON.parse(localStorage.getItem('teachers')||'null')
    const classes = JSON.parse(localStorage.getItem('classes')||'null')
    const announcements = JSON.parse(localStorage.getItem('announcements')||'[]')

    const teachersCount = Array.isArray(teachers) ? teachers.length : 4
    const classesCount = Array.isArray(classes) ? classes.length : 12

    const elStudents = document.getElementById('stat-students')
    const elTeachers = document.getElementById('stat-teachers')
    const elClasses = document.getElementById('stat-classes')
    const elAnnouncements = document.getElementById('stat-announcements')

    if(elStudents) elStudents.textContent = students
    if(elTeachers) elTeachers.textContent = teachersCount
    if(elClasses) elClasses.textContent = classesCount
    if(elAnnouncements) elAnnouncements.textContent = announcements.length

    // Render announcements
    const listEl = document.getElementById('announcements-list')
    if(listEl){
      listEl.innerHTML = ''
      announcements.slice().reverse().forEach((a, idx)=>{
        const item = document.createElement('div')
        item.className = 'card'
        item.style.marginBottom = '10px'
        item.innerHTML = `<strong>${a.title}</strong><p style="color:var(--muted)">${new Date(a.createdAt).toLocaleString()}</p><p>${a.body}</p><button data-index="${announcements.length-1-idx}" class="btn" style="margin-top:8px">Hapus</button>`
        listEl.appendChild(item)
      })

      listEl.addEventListener('click', (ev)=>{
        const t = ev.target
        if(t.tagName==='BUTTON' && t.dataset.index!=null){
          const i = Number(t.dataset.index)
          const all = JSON.parse(localStorage.getItem('announcements')||'[]')
          all.splice(i,1)
          localStorage.setItem('announcements', JSON.stringify(all))
          initDashboard()
        }
      })
    }

    // Announcement form
    const annForm = document.getElementById('announcement-form')
    if(annForm){
      annForm.addEventListener('submit', (e)=>{
        e.preventDefault()
        const fd = new FormData(annForm)
        const title = fd.get('title')
        const body = fd.get('body')
        const all = JSON.parse(localStorage.getItem('announcements')||'[]')
        all.push({title,body,createdAt:new Date().toISOString()})
        localStorage.setItem('announcements', JSON.stringify(all))
        annForm.reset()
        initDashboard()
      })
    }

    const clearBtn = document.getElementById('clear-announcements')
    if(clearBtn){
      clearBtn.addEventListener('click', ()=>{
        if(confirm('Hapus semua pengumuman?')){
          localStorage.removeItem('announcements')
          initDashboard()
        }
      })
    }

    const exportStudents = document.getElementById('export-students')
    if(exportStudents){
      exportStudents.addEventListener('click', ()=>{
        const items = JSON.parse(localStorage.getItem('ppdb_submissions')||'[]')
        if(!items.length){ alert('Tidak ada data siswa.'); return }
        const blob = new Blob([JSON.stringify(items, null, 2)], {type:'application/json'})
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'students.json'
        document.body.appendChild(a)
        a.click(); a.remove(); URL.revokeObjectURL(url)
      })
    }

    // Render applicants list
    const applicantsContainer = document.getElementById('applicants-container')
    if(applicantsContainer){
      const applicants = JSON.parse(localStorage.getItem('ppdb_submissions')||'[]')
      if(!applicants.length){
        applicantsContainer.innerHTML = '<p>Tidak ada pendaftar.</p>'
      }else{
        const table = document.createElement('table')
        table.style.width='100%'
        table.style.borderCollapse='collapse'
        table.innerHTML = `
          <thead>
            <tr style="text-align:left;border-bottom:1px solid #e6edf6">
              <th>Nomor</th><th>Nama</th><th>Tgl Daftar</th><th>Status</th><th>Aksi</th>
            </tr>
          </thead>
        `
        const tbody = document.createElement('tbody')
        applicants.slice().reverse().forEach((a, idx)=>{
          const tr = document.createElement('tr')
          tr.style.borderBottom='1px solid #f1f5f9'
          tr.innerHTML = `
            <td style="padding:8px">${a.regNumber||''}</td>
            <td style="padding:8px">${a.fullname||''}</td>
            <td style="padding:8px">${new Date(a.submittedAt).toLocaleString()}</td>
            <td style="padding:8px">${a.status||'Pending'}</td>
            <td style="padding:8px">
              <select data-reg="${a.regNumber}" class="status-select">
                <option value="Pending" ${a.status==='Pending'?'selected':''}>Pending</option>
                <option value="Diterima" ${a.status==='Diterima'?'selected':''}>Diterima</option>
                <option value="Ditolak" ${a.status==='Ditolak'?'selected':''}>Ditolak</option>
              </select>
              <button data-reg="${a.regNumber}" class="btn small export-applicant" style="margin-left:8px">Unduh</button>
            </td>
          `
          tbody.appendChild(tr)
        })
        table.appendChild(tbody)
        applicantsContainer.innerHTML = ''
        applicantsContainer.appendChild(table)

        // Handle status change and export
        applicantsContainer.addEventListener('change', (ev)=>{
          const s = ev.target
          if(s.classList && s.classList.contains('status-select')){
            const reg = s.dataset.reg
            const all = JSON.parse(localStorage.getItem('ppdb_submissions')||'[]')
            const idx = all.findIndex(x=>x.regNumber===reg)
            if(idx>-1){ all[idx].status = s.value; localStorage.setItem('ppdb_submissions', JSON.stringify(all)); initDashboard() }
          }
        })

        applicantsContainer.addEventListener('click', (ev)=>{
          const t = ev.target
          if(t.classList && t.classList.contains('export-applicant')){
            const reg = t.dataset.reg
            const all = JSON.parse(localStorage.getItem('ppdb_submissions')||'[]')
            const item = all.find(x=>x.regNumber===reg)
            if(!item){ alert('Data tidak ditemukan'); return }
            const blob = new Blob([JSON.stringify(item, null, 2)], {type:'application/json'})
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url; a.download = `${reg}.json`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url)
          }
        })
      }
    }

    const exportAnnouncements = document.getElementById('export-announcements')
    if(exportAnnouncements){
      exportAnnouncements.addEventListener('click', ()=>{
        const items = JSON.parse(localStorage.getItem('announcements')||'[]')
        if(!items.length){ alert('Tidak ada pengumuman.'); return }
        const blob = new Blob([JSON.stringify(items, null, 2)], {type:'application/json'})
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'announcements.json'
        document.body.appendChild(a)
        a.click(); a.remove(); URL.revokeObjectURL(url)
      })
    }
  }

  // Auto-init dashboard if present
  if(document.getElementById('stat-students') || document.getElementById('announcements-list')){
    initDashboard()
  }
})
