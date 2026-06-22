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
})
