const surahNames=["الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام","الأعراف","الأنفال","التوبة","يونس","هود","يوسف","الرعد","إبراهيم","الحجر","النحل","الإسراء","الكهف","مريم","طه","الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء","النمل","القصص","العنكبوت","الروم","لقمان","السجدة","الأحزاب","سبأ","فاطر","يس","الصافات","ص","الزمر","غافر","فصلت","الشورى","الزخرف","الدخان","الجاثية","الأحقاف","محمد","الفتح","الحجرات","ق","الذاريات","الطور","النجم","القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر","الممتحنة","الصف","الجمعة","المنافقون","التغابن","الطلاق","التحريم","الملك","القلم","الحاقة","المعارج","نوح","الجن","المزمل","المدثر","القيامة","الإنسان","المرسلات","النبأ","النازعات","عبس","التكوير","الانفطار","المطففين","الانشقاق","البروج","الطارق","الأعلى","الغاشية","الفجر","البلد","الشمس","الليل","الضحى","الشرح","التين","العلق","القدر","البينة","الزلزلة","العاديات","القارعة","التكاثر","العصر","الهمزة","الفيل","قريش","الماعون","الكوثر","الكافرون","النصر","المسد","الإخلاص","الفلق","الناس"];
let recorder=null,chunks=[];
function show(id){
  document.querySelectorAll("main>.panel").forEach(x=>x.classList.remove("active"));
  const homePanel=document.getElementById("home");
  if(homePanel)homePanel.style.display=id==="home"?"block":"none";
  if(id!=="home"){const panel=document.getElementById(id);if(panel)panel.classList.add("active");}
  refreshStars();
}
function home(){show("home");}
function filterSurahs(){
  const input=document.getElementById("search"),list=document.getElementById("surahs");
  if(!input||!list)return;
  const q=(input.value||"").trim();
  list.innerHTML=surahNames.map((n,i)=>({n,i})).filter(x=>x.n.includes(q)).map(x=>'<div class="surah"><span>'+(x.i+1)+'. '+x.n+'</span><span>📖</span></div>').join("");
}
function say(msg){
  const status=document.getElementById("repeatStatus");
  if(status)status.textContent=msg||"اضغط تشغيل داخل مشغل الصوت.";
  const audio=document.getElementById("quranAudio");
  if(audio)audio.play().catch(()=>{if(status)status.textContent="اضغط زر التشغيل داخل مشغل الصوت.";});
}
function refreshStars(){
  const n=Number(localStorage.getItem("baraemStars")||0);
  ["stars","stars2"].forEach(id=>{const el=document.getElementById(id);if(el)el.textContent=n;});
}
function addStar(){localStorage.setItem("baraemStars",String(Number(localStorage.getItem("baraemStars")||0)+1));refreshStars();}
async function startRec(){
  const status=document.getElementById("recordStatus")||document.getElementById("repeatStatus");
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:true});
    chunks=[];recorder=new MediaRecorder(stream);
    recorder.ondataavailable=e=>chunks.push(e.data);
    recorder.onstop=()=>{
      const blob=new Blob(chunks,{type:"audio/webm"}),url=URL.createObjectURL(blob);
      const player=document.getElementById("player"),save=document.getElementById("save");
      if(player){player.src=url;player.hidden=false;}
      if(save){save.href=url;save.hidden=false;}
      stream.getTracks().forEach(t=>t.stop());
    };
    recorder.start();if(status)status.textContent="جاري التسجيل…";
  }catch(e){if(status)status.textContent="اسمح باستخدام الميكروفون وتأكد من فتح التطبيق عبر HTTPS.";}
}
function stopRec(){
  if(recorder&&recorder.state!=="inactive"){
    recorder.stop();
    const status=document.getElementById("recordStatus")||document.getElementById("repeatStatus");
    if(status)status.textContent="تم إيقاف التسجيل.";
  }
}
document.addEventListener("DOMContentLoaded",()=>{
  const chosen=document.getElementById("chosen");
  if(chosen)chosen.innerHTML=surahNames.map((n,i)=>'<option value="'+(i+1)+'">'+(i+1)+'. '+n+'</option>').join("");
  const repeat=document.getElementById("repeat");
  if(repeat&&!document.getElementById("quranAudio")){
    const p=repeat.querySelector("p.hint");
    if(p){p.textContent="استمع إلى الجزء الصوتي المتاح من سورة البقرة بصوت الشيخ ياسر الدوسري، ثم كرر ما تسمعه.";}
    const audio=document.createElement("audio");
    audio.id="quranAudio";audio.controls=true;audio.preload="metadata";
    const source=document.createElement("source");
    source.src="./baqarah_part_00.mp3";source.type="audio/mpeg";
    audio.appendChild(source);
    const note=document.createElement("p");note.className="hint";note.textContent="هذا هو الجزء الصوتي الموجود حاليًا فقط، وسنضيف بقية السورة على أجزاء.";
    if(p)p.after(audio,note);else repeat.appendChild(audio);
  }
  filterSurahs();refreshStars();
});
