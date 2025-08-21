import ArtistService from "../../services/api/ArtistService.js";
import PlayListService from "../../services/api/PlayListService.js";
import { formatTime } from "../../utils/formatters.js";
import { createElement } from "../../utils/helpers.js";
import ArtistHero from "../artist/ArtistHero.js";
import Playlist from "../playlist/PLayList.js";
import ShowAll from "../show/ShowAll.js";

class Home {
  artistData = [];
  albumData = [];
  playListData = [];

  setArtistData(data) {
    this.artistData = data;
  }

  setAlbumData(data) {
    this.albumData = data;
  }

  setPlayListData(data) {
    this.playListData = data;
  }
  setupPlayer(album) {
    if (
      !this.controlPlayIcon ||
      !this.progress ||
      !this.currentTimeEl ||
      !this.durationTimeEl ||
      !this.audio
    ) {
      this.audio = document.querySelector("#audioPlay");
      const playBtnCt = document.querySelector(".control-btn.play-btn");
      this.controlPlayIcon = document.querySelector(
        ".control-btn.play-btn.tooltip i"
      );
      this.progress = document.querySelector(".progress-bar");
      this.currentTimeEl = document.querySelector(".current-time");
      this.durationTimeEl = document.querySelector(".duration-time");

      playBtnCt.onclick = () => {
        if (this.isPlaying) {
          this.audio.pause();
        } else {
          this.isPlaying = true;
          this.audio.play();
        }
      };
      this.audio.onplay = () => {
        this.controlPlayIcon.className = "fas fa-pause";
        this.playIcon.className = "fas fa-pause";
      };
      this.audio.onpause = () => {
        this.isPlaying = false;
        this.controlPlayIcon.className = "fas fa-play";
        this.playIcon.className = "fas fa-play";
      };
      this.audio.ontimeupdate = () => {
        if (this.progress.seeking) return;
        const percent =
          (this.audio.currentTime / this.audio.duration) * 100 || 0;
        this.progress.value = percent || 0;
        if (this.currentTimeEl) {
          this.currentTimeEl.textContent = formatTime(percent);
        }
      };

      this.progress.onmousedown = () => {
        this.progress.seeking = true;
      };

      this.progress.onmouseup = () => {
        const percent = +this.progress.value;
        this.audio.currentTime = (this.audio.duration / 100) * percent;
        this.progress.seeking = false;
      };
      this.audio.onloadeddata = () => {
        if (this.durationTimeEl) {
          this.durationTimeEl.textContent = formatTime(
            Math.floor(this.audio.duration)
          );
        }
      };
      this.audio.onended = () => {
        this.audio.currentTime = 0;
        return;
      };
    }

    const playerLeft = document.querySelector(".player-left");
    const title = document.querySelector(".player-title");
    const artist = document.querySelector(".player-artist");

    const oldImage = playerLeft.querySelector(".player-image");
    if (oldImage) oldImage.remove();

    const image = createElement("img", {
      className: "player-image",
      attributes: {
        src: album.image_url
          ? `${album.image_url}?height=56&width=56`
          : "placeholder.svg?height=56&width=56",
        alt: album.title || "Unknown album",
      },
    });

    playerLeft.prepend(image);

    if (title) title.textContent = album.title || "Unknown title";
    if (artist) artist.textContent = album.artist_name || "Unknown artist";

    let audio = document.querySelector("#audioPlay");
    if (album.audio_url) {
      audio.src = album.audio_url;
      audio.play();
    } else {
      console.warn("Album này không có audio_url để phát");
    }
  }

  constructor(container) {
    this.container = container;
    this.contentWrapper = document.querySelector(".content-wrapper");
    this.contentComponent = new ArtistHero(this.contentWrapper);
    this.playListComponent = new Playlist(this.contentWrapper);
    this.accessToken = localStorage.getItem("accessToken");
    this.showAll = new ShowAll(container);
  }
  // Chi tiết click Artists ở home
  async handleArtistHome(id) {
    try {
      const { artist, tracks } = await ArtistService.getArtistDetails(
        id,
        this.accessToken
      );
      this.contentComponent.render(artist, tracks, id, artist.is_following);
    } catch (error) {
      console.error("Lỗi lấy artist details", error);
    }
  }

  async handlerPlayHome(id) {
    try {
      const response = await PlayListService.getPlayListById(id);
      const playlist = response.data;
      this.playListComponent.createPlaylistPage(
        playlist.image_url,
        playlist.name,
        playlist.id
      );
    } catch (error) {
      console.error("Lỗi lấy playlist details", error);
    }
  }

  handleViewAll(title, mode) {
    let dataToShow = [];
    console.log(mode);
    switch (mode) {
      case "artist":
        dataToShow = this.artistData;
        break;
      case "album":
        dataToShow = this.albumData;
        break;
      case "playlist":
        dataToShow = this.playListData;
        break;
      default:
        return;
    }
    console.log(dataToShow);
    console.log(this.showAll);
    this.showAll.render(dataToShow, title, mode);
  }

  render(data, title = "Nghệ sĩ yêu thích của bạn", mode = "artist") {
    if (this.setData === 0) {
      this.data = data;
    }
    // Tạo thẻ <section> để chứa toàn bộ nội dung
    const section = createElement("section", {
      className: "home",
    });

    // Tạo phần tiêu đề (header) của section, bao gồm tiêu đề và nút "Hiện tất cả"
    const header = createElement("div", {
      className: "section-header",
      innerHTML: `
      <h2 class="home-title">${title}</h2>
    `,
    });

    const show = createElement("div", {
      innerHTML: `<a class='view-all'>Xem tất cả</a>`,
    });
    show.onclick = (e) => {
      this.handleViewAll(title, mode);
    };
    header.appendChild(show);

    // Tạo phần chứa các card nội dung (dạng lưới)
    const contentGrid = createElement("div", {
      className: "content-grid",
    });

    // Duyệt qua từng phần tử trong mảng
    let img;
    data.forEach((item) => {
      // Mode Playlist
      if (mode === "playlist") {
        // Nếu không có image hoặc bằng img mắc định
        if (
          !item.image_url ||
          item.image_url === "https://example.com/playlist-cover.jpg"
        ) {
          img = createElement("div", {
            className: " playlist-cover play-list-image",
          });

          // Icon trái tim ở giữa ảnh
          const icon = createElement("i", {
            className: "fas fa-heart",
          });
          img.appendChild(icon);
          // nếu khác thì có ảnh
        } else {
          // Lấy playlist giống ablum
          img = createElement("img", {
            className: mode === "artist" ? "artist-img" : "album-img",
            attributes: {
              src: item.image_url,

              alt: mode === "artist" ? item.name : item.artist_name,
            },
          });
        }
      } else {
        // Khác mode
        // Tạo ảnh đại diện của artist hoặc album
        img = createElement("img", {
          className: mode === "artist" ? "artist-img" : "album-img",
          attributes: {
            src: item.image_url,
            alt: mode === "artist" ? item.name : item.artist_name,
          },
        });
      }
      const figure = createElement("figure", {
        className: "content-img",
      });

      if (img.closest(".album-img")) {
        figure.onclick = () => {
          if (!this.isPlaying) {
            this.isPlaying = true;
          }
          document.querySelectorAll(".play-btn-home i").forEach((icon) => {
            icon.className = "fas fa-play";
          });
          if (!this.audio || !this.audio.src.includes(item.audio_url)) {
            this.setupPlayer(item);

            this.playIcon = playIcon;
            playIcon.className = "fas fa-pause";
            this.controlPlayIcon.className = "fas fa-pause";
          } else {
            if (!this.audio.paused) {
              this.audio.pause();
              playIcon.className = "fas fa-play";
              this.controlPlayIcon.className = "fas fa-play";
            } else {
              this.audio.play();
              playIcon.className = "fas fa-pause";
              this.controlPlayIcon.className = "fas fa-pause";
            }
          }
        };
      }

      figure.appendChild(img);
      const playBtn = createElement("button", {
        className: "play-btn-large play-btn-home",
      });
      const playIcon = createElement("i", { className: "fas fa-play" });
      playBtn.appendChild(playIcon);
      figure.appendChild(playBtn);

      //  Tên nghệ sĩ hoặc tên album
      const title = createElement("div", {
        className: "content-title",
        textContent:
          mode === "artist"
            ? item.name
            : mode === "playlist"
            ? item.name
            : item.artist_name,
      });

      // "Nghệ sĩ" nếu là mode artist, còn không thì là tên album
      const subtitle = createElement("div", {
        className: "content-subtitle",
        textContent:
          mode === "artist"
            ? "Nghệ sĩ"
            : mode === "playlist"
            ? `By ${item.user_display_name ?? "Không biết ai"}`
            : item.name,
      });

      // Bọc tiêu đề và phụ đề lại trong 1 khối info
      const info = createElement("div", {
        className: "content-info",
      });
      info.appendChild(title);
      info.appendChild(subtitle);

      // Gộp phần ảnh và info thành 1 card
      const card = createElement("div", {
        className: "content-card",
      });
      // Nếu là nghệ sĩ, gắn sự kiện click để mở trang chi tiết nghệ sĩ
      if (mode === "artist") {
        card.onclick = () => {
          this.handleArtistHome(item.id);
        };
      } else if (mode === "playlist") {
        card.onclick = () => {
          this.handlerPlayHome(item.id);
        };
      }
      card.appendChild(figure);
      card.appendChild(info);

      // Thêm card vào lưới
      contentGrid.appendChild(card);
    });

    // Thêm phần header và lưới nội dung vào section
    section.appendChild(header);
    section.appendChild(contentGrid);

    // Thêm section vào container chính
    this.container.appendChild(section);
  }
}

export default Home;
