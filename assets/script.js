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

      const submission = {
        id: 'ppdb-' + Date.now(),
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
      msg.textContent = 'Pendaftaran berhasil disimpan secara lokal. Anda dapat mengunduh data JSON.'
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
})
