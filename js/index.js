
 
  let heartCount = 0;
  let coinCount = 100;
  let likedServices = new Set();
  let callHistory = [];


  const heartCountEl = document.getElementById("heartCount");
  const coinCountEl = document.getElementById("coinCount");
  const historyList = document.getElementById("historyList");
  const clearHistoryBtn = document.getElementById("clearHistory");


  function updateStats(){
    heartCountEl.textContent = heartCount;
    coinCountEl.textContent = coinCount;
  }


  function renderHistory(){
    historyList.innerHTML = "";
    if(callHistory.length === 0){
      historyList.innerHTML = "<p>No calls yet.</p>";
      return;
    }
    callHistory.forEach(item => {
      const div = document.createElement("div");
      div.className = "history-item";
      div.textContent = `${item.serviceName} - ${item.number} (${item.timestamp})`;
      historyList.appendChild(div);
    });
  }

  function attachEvents(){
    document.querySelectorAll(".card-item").forEach(card => {
      const serviceName = card.querySelector("h1").textContent.trim();
      const number = card.querySelector(".value").textContent.trim();

   
      const likeBtn = card.querySelector(".hrd-img i");
      likeBtn.addEventListener("click", () => {
        if(likedServices.has(serviceName)){
          likedServices.delete(serviceName);
          heartCount--;
          likeBtn.classList.remove("fa-solid");
          likeBtn.classList.add("fa-regular");
          likeBtn.style.color = "";
        } else {
          likedServices.add(serviceName);
          heartCount++;
          likeBtn.classList.remove("fa-regular");
          likeBtn.classList.add("fa-solid");
          likeBtn.style.color = "red";
        }
        updateStats();
      });


      const copyBtn = card.querySelector(".copy span");
      copyBtn.addEventListener("click", () => {
        navigator.clipboard.writeText(number).then(()=>{
          alert(`Copied: ${serviceName} - ${number}`);
        }).catch(()=>{
          alert("Clipboard not supported in this browser.");
        });
      });

      
      const callBtn = card.querySelector(".call span");
      callBtn.addEventListener("click", () => {
        if(coinCount < 20){
          alert("Insufficient coins! Need at least 20.");
          return;
        }
        coinCount -= 20;
        alert(`Calling ${serviceName}\nNumber: ${number}`);

        const historyItem = {
          serviceName: serviceName,
          number: number,
          timestamp: new Date().toLocaleTimeString()
        };
        callHistory.unshift(historyItem);
        updateStats();
        renderHistory();
      });
    });
  }

  
  clearHistoryBtn.addEventListener("click", () => {
    callHistory = [];
    renderHistory();
    alert("History cleared!");
  });

  
  updateStats();
  renderHistory();
  attachEvents();

