function initializeParallelView() {
  // 動画要素を取得
  let video = document.querySelector("video");

  if (!video) {
    console.log("Video element not found. Retrying...");
    setTimeout(initializeParallelView, 1000);
    return;
  }
  console.log("Video element found.");

  // コンテナ要素を作成
  let container = document.createElement("div");
  container.id = "parallel-view-container";
  container.style.display = "flex";
  container.style.position = "relative";
  container.style.width = "1000px";
  container.style.height = "1000px";

  video.playbackRate = 1.5;


  // 2つの動画をコンテナに追加
  let video1 = document.createElement("video");
 // オリジナルの動画がロードされるのを待つ
 video.addEventListener('loadedmetadata', () => {
  // ストリームをキャプチャ
  let stream = video.captureStream();
  
  // 新しいvideo要素にストリームを設定
  video1.srcObject = stream;
  video1.controls = true;
  video1.muted = true;
  video1.autoplay = true;
  
  container.appendChild(video1);
});

  // video1.src = video.src;
  // video1.controls = true;
  // video1.muted = true;
  // video1.autoplay = true;
  // container.appendChild(video1);
  video1.id = "parallel-view-video1";
  let video2 = video.cloneNode(true);
  video2.id = "parallel-view-video2";
  container.appendChild(video2);
  //　アンカーを追加
  let anchor = document.createElement("div");
  anchor.className = "center-axis";
  anchor.style.position = "absolute";
  anchor.style.left = "50%";
  anchor.style.height = "100%";
  anchor.style.width = "10px";
  anchor.style.top = "0";
  anchor.style.backgroundColor = "red";
  anchor.style.zIndex = "100";
  anchor.style.transition = "left 0.3s ease";
  container.appendChild(anchor);

  // スタイルを適用
  [video1, video2].forEach((v) => {
    v.style.width = "50%";
    v.style.height = "auto";
    v.style.transition = "transform 0.3s ease";
    v.style.position = "absolute";
  });

  video1.style.transform = "translate(0%, 50%)";
  video1.style.left = "0%";

  video2.style.transform = "translate(0%, 50%)";
  video2.style.right = "0%";

  // 元の動画を置き換え
  video.parentNode.replaceChild(container, video);
  video.style.visibility = "hidden";
  video.style.zIndex = "-1";

  // コントロールパネルを作成
  let controlPanel = document.createElement("div");
  controlPanel.id = "parallel-view-controls";
  controlPanel.style.display = "flex";
  controlPanel.style.alignItems = "center";
  controlPanel.style.marginLeft = "10px";

  // サイズ調整スライダー
  // let sizeSlider = document.createElement("input");
  // sizeSlider.type = "range";
  // sizeSlider.min = "50";
  // sizeSlider.max = "100";
  // sizeSlider.value = "100";
  // sizeSlider.style.width = "100px";
  // sizeSlider.addEventListener("input", adjustSize);
  // controlPanel.appendChild(sizeSlider);

  // 中心軸調整スライダー
  let centerSlider = document.createElement("input");
  centerSlider.type = "range";
  centerSlider.min = "0";
  centerSlider.max = "100";
  centerSlider.value = "50";
  centerSlider.style.width = "100px";
  centerSlider.addEventListener("input", adjustCenter);
  controlPanel.appendChild(centerSlider);

  // 平行法モード切り替えボタン
  let modeToggleButton = document.createElement("button");
  modeToggleButton.textContent = "通常モード";
  modeToggleButton.addEventListener("click", toggleMode);
  controlPanel.appendChild(modeToggleButton);

  // コントロールパネルを既存のコントロールバーに追加
  let existingControls = document.querySelector(".ytp-left-controls");
  if (existingControls) {
    existingControls.appendChild(controlPanel);
  }

  let isParallelMode = true;
  let autoResizeInterval;

  // function adjustSize() {
  //   let scale = sizeSlider.value / 100;
  //   video1.style.transform = `scale(${scale})`;
  //   video2.style.transform = `scale(${scale})`;
  // }

  function adjustCenter() {
    let center = centerSlider.value;
    anchor.style.left = `${center}%`;
  }

  function toggleMode() {
    isParallelMode = !isParallelMode;
    if (isParallelMode) {
      video2.style.display = "block";
      modeToggleButton.textContent = "通常モード";
      // startAutoResize();
    } else {
      video2.style.display = "none";
      modeToggleButton.textContent = "平行法モード";
      stopAutoResize();
    }
  }

  // function startAutoResize() {
  //   let increasing = true;
  //   let currentSize = 100;
  //   autoResizeInterval = setInterval(() => {
  //     if (increasing) {
  //       currentSize += 1;
  //       if (currentSize >= 100) increasing = false;
  //     } else {
  //       currentSize -= 1;
  //       if (currentSize <= 50) increasing = true;
  //     }
  //     sizeSlider.value = currentSize;
  //     adjustSize();
  //   }, 100);
  // }

  function stopAutoResize() {
    clearInterval(autoResizeInterval);
  }

  // 動画の同期を保つ
  function syncVideos(event) {
    if (event.target === video) {
      video1.currentTime = video.currentTime;
      video2.currentTime = video.currentTime;
      if (event.type === "play") {
        video1.play();
        video2.play();
      }
      if (event.type === "pause") {
        video1.pause();
        video2.pause();
      }
    } else if (event.target === video1) {
      video.currentTime = video1.currentTime;
      video2.currentTime = video1.currentTime;
      if (event.type === "play") {
        video.play();
        video2.play();
      }
      if (event.type === "pause") {
        video.pause();
        video2.pause();
      }
    } else {
      video.currentTime = video2.currentTime;
      video1.currentTime = video2.currentTime;
      if (event.type === "play") {
        video.play();
        video1.play();
      }
      if (event.type === "pause") {
        video.pause();
        video1.pause();
      }
    }
  }

  video.addEventListener("play", syncVideos);
  video.addEventListener("pause", syncVideos);
  video.addEventListener("seeked", syncVideos);
  video1.addEventListener("play", syncVideos);
  video1.addEventListener("pause", syncVideos);
  video1.addEventListener("seeked", syncVideos);
  video2.addEventListener("play", syncVideos);
  video2.addEventListener("pause", syncVideos);
  video2.addEventListener("seeked", syncVideos);

  // 初期設定
  // startAutoResize();
}

//ページ読み込み完了時にも初期化を試みる
window.addEventListener("load", initializeParallelView);
