fx_version 'cerulean'
game 'gta5'

author 'N E V A'
description 'Loading Screen NEVA Ultimate'
version '1.0.0'

lua54 'yes'

loadscreen 'html/index.html'
loadscreen_cursor 'yes'

files {
    'html/index.html',
    'html/style.css',
    'html/script.js',
    'config.js',
    'html/img/*.png',
    'html/img/*.jpg',
    'html/img/*.jpeg',
    'html/img/gallery/*.png',
    'html/img/gallery/*.jpg',
    'html/img/gallery/*.jpeg',
    'html/musics/*.mp3',
    'html/musics/*.png',
}

client_scripts {
    'client/*.lua'
}

server_scripts {
    'server/*.lua'
}
dependency '/assetpacks'
dependency '/assetpacks'