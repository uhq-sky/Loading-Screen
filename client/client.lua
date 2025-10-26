------------------------------------------------------------
-- Loadingscreen Client Utilities
-- - Expose 3 exports:
--    * isLoadingscreenActive() -> bool
--    * hideLoadingscreen()
--    * extendLoadingscreen()
-- - Gère un callback NUI "loadingscreenHidden" pour marquer la fin.
------------------------------------------------------------

local isActive = true

-- NUI -> Lua : appelé par l'UI quand l'écran de chargement est caché
RegisterNUICallback("loadingscreenHidden", function(_, cb)
  isActive = false
  if cb then cb("ok") end
end)

-- Export: savoir si le loadingscreen est encore actif
exports("isLoadingscreenActive", function()
  return isActive
end)

-- Export: demander à l'UI de masquer le loadingscreen (si actif)
exports("hideLoadingscreen", function()
  if isActive then
    SendNUIMessage({ eventName = "hideLoadingscreen" })
  end
end)

-- Export: demander à l'UI de prolonger le loadingscreen (si actif)
exports("extendLoadingscreen", function()
  if isActive then
    SendNUIMessage({ eventName = "extendLoadingscreen" })
  end
end)

-- Petit bootstrap: au bout d’1s, si toujours actif, on l’étend
CreateThread(function()
  Wait(1000)
  if isActive then
    SendNUIMessage({ eventName = "extendLoadingscreen" })
  end
end)
