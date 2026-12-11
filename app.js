const surahNames=["الفاتحة","البقرة","آل عمران","النساء","المائدة","الأنعام","الأعراف","الأنفال","التوبة","يونس","هود","يوسف","الرعد","إبراهيم","الحجر","النحل","الإسراء","الكهف","مريم","طه","الأنبياء","الحج","المؤمنون","النور","الفرقان","الشعراء","النمل","القصص","العنكبوت","الروم","لقمان","السجدة","الأحزاب","سبأ","فاطر","يس","الصافات","ص","الزمر","غافر","فصلت","الشورى","الزخرف","الدخان","الجاثية","الأحقاف","محمد","الفتح","الحجرات","ق","الذاريات","الطور","النجم","القمر","الرحمن","الواقعة","الحديد","المجادلة","الحشر","الممتحنة","الصف","الجمعة","المنافقون","التغابن","الطلاق","التحريم","الملك","القلم","الحاقة","المعارج","نوح","الجن","المزمل","المدثر","القيامة","الإنسان","المرسلات","النبأ","النازعات","عبس","التكوير","الانفطار","المطففين","الانشقاق","البروج","الطارق","الأعلى","الغاشية","الفجر","البلد","الشمس","الليل","الضحى","الشرح","التين","العلق","القدر","البينة","الزلزلة","العاديات","القارعة","التكاثر","العصر","الهمزة","الفيل","قريش","الماعون","الكوثر","الكافرون","النصر","المسد","الإخلاص","الفلق","الناس"];
let recorder=null,chunks=[],activeSurah=1;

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
  list.innerHTML=surahNames.map((n,i)=>({n,i}))
    .filter(x=>x.n.includes(q))
    .map(x=>'<button type="button" class="surah" style="width:100%;border:0;background:white;text-align:right;font:inherit;color:inherit;cursor:pointer" onclick="playSurah('+(x.i+1)+')"><span>'+(x.i+1)+'. '+x.n+'</span><span>▶️ استمع</span></button>')
    .join("");
}
function playSurah(number){
  activeSurah=number;
  const audio=document.getElementById("quranAudio");
  const status=document.getElementById("quranStatus");
  const repeatStatus=document.getElementById("repeatStatus");
  if(!audio){if(status)status.textContent="مشغل الصوت غير جاهز. حدّث الصفحة وحاول مرة أخرى.";return;}
  const file=String(number).padStart(3,"0")+".mp3";
  audio.src="https://server11.mp3quran.net/yasser/"+file;
  audio.load();
  if(status)status.textContent="جاري تشغيل سورة "+surahNames[number-1]+" بصوت الشيخ ياسر الدوسري.";
  if(repeatStatus)repeatStatus.textContent="السورة المختارة: "+surahNames[number-1]+". اضغط تشغيل التلاوة للاستماع.";
  audio.play().catch(()=>{
    if(status)status.textContent="اضغط زر التشغيل داخل مشغل الصوت. تأكد من اتصال الإنترنت.";
  });
}
function say(msg){
  const status=document.getElementById("repeatStatus");
  if(status)status.textContent=msg||"جاري تشغيل السورة المختارة.";
  const audio=document.getElementById("quranAudio");
  if(audio){
    if(!audio.src)audio.src="https://server11.mp3quran.net/yasser/"+String(activeSurah).padStart(3,"0")+".mp3";
    audio.play().catch(()=>{if(status)status.textContent="اضغط تشغيل داخل مشغل الصوت وتأكد من الإنترنت.";});
  }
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
  const quran=document.getElementById("quran");
  if(quran&&!document.getElementById("quranAudio")){
    const audio=document.createElement("audio");
    audio.id="quranAudio";audio.controls=true;audio.preload="none";audio.style.width="100%";
    const status=document.createElement("div");
    status.id="quranStatus";status.className="status";
    status.textContent="اختار أي سورة من القائمة واضغط استمع. يلزم اتصال بالإنترنت.";
    const list=document.getElementById("surahs");
    if(list)list.after(audio,status);
  }
  const hint=document.querySelector("#quran p.hint");
  if(hint)hint.textContent="اختار أي سورة من سور القرآن الـ114 واستمع إليها بصوت الشيخ ياسر الدوسري. يلزم اتصال بالإنترنت.";
  const repeatHint=document.querySelector("#repeat p.hint");
  if(repeatHint)repeatHint.textContent="اختار سورة من قائمة القرآن الكريم أولًا، ثم اضغط تشغيل التلاوة وكرر ما تسمعه.";
  filterSurahs();refreshStars();
});
