let config = null;

let currentMusicIndex = 0;
let audio = null;
let isMuted = false;
let isPlaylistCollapsed = true;

let ytAPIReady = false;

let progressInterval = null;
let lastVolumeValue = 100; 

function onYouTubeIframeAPIReady() {}

function onPlayerReady(event) {}

function onPlayerStateChange(event) {}

initApp();

function initApp() {
    setTimeout(function() {
        console.log("Initialisation de l'application...");
        
        initializeConfig();
        initializeMusicPlayer();
        initializePlaylist();
        initializeUIToggle();
        initializeAccordion();
        initializeLoadingBar();
        initializeGallery();
        
        loadMusic(currentMusicIndex);
    }, 500);
}

function loadYouTubeAPI() {}

function initializeConfig() {
    document.getElementById('serverLogo').src = `img/${Config.serverLogo}?t=${Date.now()}`;
    
    if (Config.upperName) {
        document.getElementById('name_top').textContent = Config.upperName;
    }
    
    if (Config.lowerName) {
        document.getElementById('actual-text').textContent = " " + Config.lowerName + " ";
        document.getElementById('hover-text').textContent = " " + Config.lowerName + " ";
        document.querySelector('.button').setAttribute('data-text', Config.lowerName);
    }
    
    if (Config.social) {
        if (Config.social.discord) {
            document.getElementById('discordButton').href = Config.social.discord;
        }
        
        if (Config.social.youtube) {
            document.getElementById('youtubeButton').href = Config.social.youtube;
        }
        
        if (Config.social.website) {
            document.getElementById('websiteButton').href = Config.social.website;
        }
    }
    
    loadStaff();
    loadRules();
    loadUpdates();
    loadServerInfo();
}

function loadStaff() {
    const staffGrid = document.getElementById('staffGrid');
    if (!staffGrid || !Config.staff || !Config.staff.length) return;
    
    staffGrid.innerHTML = '';
    
    Config.staff.forEach(staff => {
        const roleClass = staff.role.toLowerCase().replace(/\s+/g, '-');
        
        const staffCard = document.createElement('div');
        staffCard.className = 'staff-card';
        staffCard.innerHTML = `
            <img src="img/${staff.image}" alt="${staff.name}" class="staff-img" onerror="this.src='img/default.png'">
            <div class="staff-name">${staff.name}</div>
            <div class="staff-role role-${roleClass}">${staff.role}</div>
        `;
        
        staffGrid.appendChild(staffCard);
    });
    
    const staffSection = document.getElementById('staffSection');
    if (staffSection) {
        staffSection.classList.remove('active');
    }
}

function loadRules() {
    const rulesList = document.getElementById('rulesList');
    if (!rulesList || !Config.rules || !Config.rules.length) return;
    
    rulesList.innerHTML = '';
    
    Config.rules.forEach(rule => {
        const li = document.createElement('li');
        li.textContent = rule;
        rulesList.appendChild(li);
    });
}

function loadUpdates() {
    const updatesContainer = document.getElementById('updatesContainer');
    if (!updatesContainer || !Config.updates || !Config.updates.length) return;
    
    updatesContainer.innerHTML = '';
    
    Config.updates.forEach(update => {
        const updateItem = document.createElement('div');
        updateItem.className = 'update-item';
        updateItem.innerHTML = `
            <div class="update-title">${update.title}</div>
            <div class="update-date">${update.date}</div>
            <div class="update-content">${update.content}</div>
        `;
        
        updatesContainer.appendChild(updateItem);
    });
}

function loadServerInfo() {
    const serverInfoContainer = document.getElementById('serverInfoContainer');
    if (!serverInfoContainer || !Config.serverInfo) return;
    
    serverInfoContainer.innerHTML = '';
    
    Config.serverInfo.forEach(info => {
        const infoItem = document.createElement('div');
        infoItem.className = 'info-item';
        infoItem.innerHTML = `
            <div class="info-title">${info.title}</div>
            <div class="info-content">${info.content}</div>
        `;
        
        serverInfoContainer.appendChild(infoItem);
    });
}


function initializeAccordion() {
    console.log("Initialisation de l'accordéon...");
    
    const accordionSections = document.querySelectorAll('.accordion-section');
    console.log(`Nombre de sections trouvées: ${accordionSections.length}`);
    
    loadStaff();
    loadUpdates();
    loadServerInfo();
    loadRules();
    
    accordionSections.forEach((section, index) => {
        const header = section.querySelector('.accordion-header');
        const content = section.querySelector('.accordion-content');
        
        if (!header || !content) {
            console.error(`Section ${index} manque header ou content`);
            return;
        }
        
        header.removeEventListener('click', handleAccordionClick);
        
        header.addEventListener('click', function() {
            handleAccordionClick(section, accordionSections);
        });
        
        console.log(`Section ${section.id} initialisée`);
    });
    
}

function handleAccordionClick(clickedSection, allSections) {
    console.log(`Clic sur section: ${clickedSection.id}`);
    
    const isCurrentlyActive = clickedSection.classList.contains('active');
    
    allSections.forEach(section => {
        section.classList.remove('active');
        console.log(`Section ${section.id} fermée`);
    });
    
    if (!isCurrentlyActive) {
        clickedSection.classList.add('active');
        console.log(`Section ${clickedSection.id} ouverte`);
    }
}


function initializeMusicPlayer() {
    const musicName = document.getElementById('musicName');
    const musicCover = document.getElementById('musicCover');
    const toggleMusic = document.getElementById('toggleMusic');
    const prevMusic = document.getElementById('prevMusic');
    const nextMusic = document.getElementById('nextMusic');
    const volumeSlider = document.getElementById('volumeSlider');
    const toggleMute = document.getElementById('toggleMute');
    const progressBar = document.querySelector('.progress-bar');
    const progressBarFill = document.querySelector('.progress-bar-fill');
    
    loadMusic(currentMusicIndex);
    
    toggleMusic.addEventListener('click', () => {
        if (audio.paused) {
            audio.play();
            toggleMusic.innerHTML = '<i class="fas fa-pause"></i>';
        } else {
            audio.pause();
            toggleMusic.innerHTML = '<i class="fas fa-play"></i>';
        }
    });

    prevMusic.addEventListener('click', () => {
        console.log("Passage à la musique précédente");
        const totalSongs = Config.music.length;
        currentMusicIndex = (currentMusicIndex - 1 + totalSongs) % totalSongs;
        loadMusic(currentMusicIndex);
    });
    
    nextMusic.addEventListener('click', () => {
        console.log("Passage à la musique suivante");
        const totalSongs = Config.music.length;
        currentMusicIndex = (currentMusicIndex + 1) % totalSongs;
        loadMusic(currentMusicIndex);
    });
    
    volumeSlider.addEventListener('input', () => {
        const volume = volumeSlider.value;
        audio.volume = volume / 100;
        
        if (volume > 0) {
            lastVolumeValue = volume;
        }
        
        if (volume == 0) {
            isMuted = true;
        } else {
            isMuted = false;
        }
        
        updateMuteButton(volume);
    });

    toggleMute.addEventListener('click', () => {
        isMuted = !isMuted;
        
        if (isMuted) {
            if (audio.volume > 0) {
                lastVolumeValue = volumeSlider.value;
            }
            
            audio.volume = 0;
            volumeSlider.value = 0;
        } else {
            volumeSlider.value = lastVolumeValue;
            audio.volume = lastVolumeValue / 100;
        }
        
        audio.muted = isMuted;
        updateMuteButton(volumeSlider.value);
    });
    
    progressBar.addEventListener('click', (e) => {
        const rect = progressBar.getBoundingClientRect();
        const pos = (e.clientX - rect.left) / rect.width;
        audio.currentTime = pos * audio.duration;
    });
}

function loadMusic(index) {
    if (audio) {
        audio.pause();
        audio.currentTime = 0;
        audio.src = '';
        audio.removeAttribute && audio.removeAttribute('src'); 
        audio.load && audio.load();
    }

    const music = Config.music[index];
    audio = new Audio(`musics/${music.file}`);
    audio.volume = document.getElementById('volumeSlider').value / 100;

    document.getElementById('musicName').textContent = music.name;
    document.getElementById('musicCover').src = `musics/${music.cover}`;
    document.querySelector('.music-author').textContent = music.author || 'Artiste inconnu';
    updateActivePlaylistItem(index);
    document.getElementById('toggleMusic').innerHTML = '<i class="fas fa-play"></i>';
    document.querySelector('.progress-bar-fill').style.width = '0%';

    audio.addEventListener('timeupdate', () => {
        const progress = (audio.currentTime / audio.duration) * 100;
        document.querySelector('.progress-bar-fill').style.width = `${progress}%`;
    });
    audio.addEventListener('ended', () => {
        const totalSongs = Config.music.length;
        currentMusicIndex = (currentMusicIndex + 1) % totalSongs;
        loadMusic(currentMusicIndex);
    });
    audio.play().then(() => {
        document.getElementById('toggleMusic').innerHTML = '<i class="fas fa-pause"></i>';
    }).catch(error => {
        console.log('Impossible de démarrer automatiquement la musique:', error);
        document.getElementById('toggleMusic').innerHTML = '<i class="fas fa-play"></i>';
    });
}

function initializePlaylist() {
    const playlistItems = document.getElementById('playlistItems');
    const togglePlaylistBtn = document.getElementById('togglePlaylistBtn');
    
    if (!playlistItems || !togglePlaylistBtn) {
        console.error("Éléments de la playlist introuvables !");
        return;
    }
    
    loadPlaylist();
    
    playlistItems.classList.remove('expanded');
    togglePlaylistBtn.classList.remove('expanded');
    
    togglePlaylistBtn.innerHTML = '<i class="fas fa-chevron-down"></i>';
    
    togglePlaylistBtn.addEventListener('click', function() {
        console.log("Bouton de basculement de la playlist cliqué");
        
        const isExpanded = playlistItems.classList.toggle('expanded');
        
        if (isExpanded) {
            console.log("Playlist étendue, affichage de l'icône vers le haut");
            togglePlaylistBtn.innerHTML = '<i class="fas fa-chevron-up"></i>';
            
            const activeItem = document.querySelector('.playlist-item.active');
            if (activeItem) {
                setTimeout(() => {
                    activeItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }, 300);
            }
        } else {
            console.log("Playlist réduite, affichage de l'icône vers le bas");
            togglePlaylistBtn.innerHTML = '<i class="fas fa-chevron-down"></i>';
        }
    });
    
    const addSongBtn = document.getElementById('addSongBtn');
    if (addSongBtn) {
        addSongBtn.style.display = 'none';
    }
}

function updatePlaylistToggleIcon(isCollapsed, toggleButton) {
    if (isCollapsed) {
        toggleButton.innerHTML = '<i class="fas fa-chevron-down"></i>';
    } else {
        toggleButton.innerHTML = '<i class="fas fa-chevron-up"></i>';
    }
}

function loadPlaylist() {
    const playlistItems = document.getElementById('playlistItems');
    playlistItems.innerHTML = '';
    

    Config.music.forEach((music, index) => {
        const playlistItem = document.createElement('div');
        playlistItem.className = 'playlist-item';
        playlistItem.dataset.index = index;
        
        playlistItem.innerHTML = `
            <img class="playlist-item-img" src="musics/${music.cover}" alt="${music.name}" onerror="this.src='musics/default-cover.png'">
            <div class="playlist-item-name">${music.name}</div>
        `;
        
        playlistItem.addEventListener('click', () => {
            currentMusicIndex = index;
            loadMusic(currentMusicIndex);
        });
        
        playlistItems.appendChild(playlistItem);
    });
    

    updateActivePlaylistItem(currentMusicIndex);
}


function updateActivePlaylistItem(index) {
    const playlistItems = document.querySelectorAll('.playlist-item');
    playlistItems.forEach(item => item.classList.remove('active'));
    
    const activeItem = document.querySelector(`.playlist-item[data-index="${index}"]`);
    if (activeItem) {
        activeItem.classList.add('active');
        
        
        if (!isPlaylistCollapsed) {
            activeItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }
}


function updateMuteButton(volume) {
    const toggleMute = document.getElementById('toggleMute');
    
    if (isMuted || volume == 0) {
        toggleMute.innerHTML = '<i class="fas fa-volume-mute"></i>';
    } else if (volume < 50) {
        toggleMute.innerHTML = '<i class="fas fa-volume-down"></i>';
    } else {
        toggleMute.innerHTML = '<i class="fas fa-volume-up"></i>';
    }
}


function initializeUIToggle() {
    console.log('Initialisation du toggle UI');
}

function initializeLoadingBar() {
    console.log('Initialisation de la progress bar de chargement');
}




function initializeGallery() {
    if (!Config.gallery || !Config.gallery.length) return;
    
    const gallerySlider = document.getElementById('gallerySlider');
    const galleryPrev = document.getElementById('galleryPrev');
    const galleryNext = document.getElementById('galleryNext');
    const galleryLightbox = document.getElementById('galleryLightbox');
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxCaption = document.getElementById('lightboxCaption');
    const closeLightbox = document.getElementById('closeLightbox');
    
    let currentSlide = 0;
    let currentLightboxIndex = 0;
    
    
    loadGalleryItems();
    

    galleryPrev.addEventListener('click', () => {
        currentSlide = (currentSlide - 1 + Config.gallery.length) % Config.gallery.length;
        updateGallerySlider();
    });
    
 
    galleryNext.addEventListener('click', () => {
        currentSlide = (currentSlide + 1) % Config.gallery.length;
        updateGallerySlider();
    });
 

    closeLightbox.addEventListener('click', () => {
        galleryLightbox.classList.remove('active');
    });
    
    
    galleryLightbox.addEventListener('click', (e) => {
        if (e.target === galleryLightbox) {
            galleryLightbox.classList.remove('active');
        }
    });
    

    document.addEventListener('keydown', (e) => {
        if (!galleryLightbox.classList.contains('active')) return;
        
        if (e.key === 'Escape') {
            galleryLightbox.classList.remove('active');
        } else if (e.key === 'ArrowLeft') {
            showPrevImage();
        } else if (e.key === 'ArrowRight') {
            showNextImage();
        }
    }); 
    
    function updateGallerySlider() {
        const galleryItems = gallerySlider.querySelectorAll('.gallery-item');
        galleryItems.forEach(item => item.style.display = 'none');
        galleryItems[currentSlide].style.display = 'block';
    }
    
    function loadGalleryItems() {
        gallerySlider.innerHTML = '';
        
        Config.gallery.forEach((item, index) => {
            const galleryItem = document.createElement('div');
            galleryItem.className = 'gallery-item';
            galleryItem.style.display = index === 0 ? 'block' : 'none';
            
            galleryItem.innerHTML = `
                <img src="img/${item.image}" alt="${item.title}" onerror="this.src='img/default-gallery.jpg'">
                <div class="gallery-item-caption">${item.title}</div>
            `;
            
            galleryItem.addEventListener('click', () => {
                openLightbox(index);
            });
            
            gallerySlider.appendChild(galleryItem);
        });
        
     
        if (!document.querySelector('.lightbox-nav')) {
            const lightboxNav = document.createElement('div');
            lightboxNav.className = 'lightbox-nav';
            lightboxNav.innerHTML = `
                <button class="lightbox-nav-btn prev-btn" id="lightboxPrev"><i class="fas fa-chevron-left"></i></button>
                <button class="lightbox-nav-btn next-btn" id="lightboxNext"><i class="fas fa-chevron-right"></i></button>
            `;
            
            document.querySelector('.lightbox-content').appendChild(lightboxNav);
            
            document.getElementById('lightboxPrev').addEventListener('click', showPrevImage);
            document.getElementById('lightboxNext').addEventListener('click', showNextImage);
        }
    }
    
    function openLightbox(index) {
        lightboxImage.src = `img/${Config.gallery[index].image}`;
        lightboxCaption.textContent = `${Config.gallery[index].title} - ${Config.gallery[index].description}`;
        galleryLightbox.classList.add('active');
        currentLightboxIndex = index;
    }
    
    function showPrevImage() {
        currentLightboxIndex = (currentLightboxIndex - 1 + Config.gallery.length) % Config.gallery.length;
        lightboxImage.src = `img/${Config.gallery[currentLightboxIndex].image}`;
        lightboxCaption.textContent = `${Config.gallery[currentLightboxIndex].title} - ${Config.gallery[currentLightboxIndex].description}`;
    }
    
    function showNextImage() {
        currentLightboxIndex = (currentLightboxIndex + 1) % Config.gallery.length;
        lightboxImage.src = `img/${Config.gallery[currentLightboxIndex].image}`;
        lightboxCaption.textContent = `${Config.gallery[currentLightboxIndex].title} - ${Config.gallery[currentLightboxIndex].description}`;
    }
}

document.addEventListener('DOMContentLoaded', function() {
    console.log("DOM entièrement chargé");
    
    setTimeout(function() {
        if (audio.paused) {
            audio.play().then(() => {
                console.log("Musique démarrée après le chargement du DOM");
                if (document.getElementById('toggleMusic')) {
                    document.getElementById('toggleMusic').innerHTML = '<i class="fas fa-pause"></i>';
                }
            }).catch(error => {
                console.error("Lecture automatique bloquée après le chargement du DOM:", error);
            });
        }
    }, 1000);
});

window.addEventListener('message', function(event) {
    switch (event.data.eventName) {
        case 'loadProgress':
            const progress = Math.round(event.data.loadFraction * 100);
            
            document.getElementById("progress-bar").style.width = progress + "%";
            document.getElementById("progress_text").textContent = `${progress}%`;
            break;
        case 'hideLoadingscreen':
            console.log('Masquage de l\'écran de chargement');
            break;
        case 'extendLoadingscreen':
            console.log('Extension de l\'écran de chargement');
            break;
    }
});
