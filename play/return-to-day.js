(() => {
  const link=document.querySelector('[data-return-to-day]');
  if(!link)return;
  function update(){
    const cross=location.hash.match(/^#age-(\d+)-week-(\d+)/);
    const single=location.hash.match(/^#week-(\d+)/);
    const age=cross?Number(cross[1]):10,week=cross?Number(cross[2]):single?Number(single[1]):1;
    let day=1;
    try{
      const previous=sessionStorage.getItem('bay-visit-day')||'';
      const m=/^#age-(\d+)-week-(\d+)-day-([1-5])$/.exec(previous);
      if(m&&Number(m[1])===age&&Number(m[2])===week)day=Number(m[3]);
    }catch{/* A direct link still opens the matching week. */}
    link.href='school.html#age-'+age+'-week-'+week+'-day-'+day;
  }
  window.addEventListener('hashchange',update);update();
})();
