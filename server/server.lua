


-- === État Loadingscreen (serveur) ========================

-- Stockage par identifier (string) -> bool (true = actif par défaut)
local LoadingScreenStates = {}

RegisterNetEvent("loadingscreen:requestState")
AddEventHandler("loadingscreen:requestState", function()
  local src = source
  local identifier = GetPlayerIdentifier(src, 0)
  if identifier then
    local state = LoadingScreenStates[identifier]
    if state == nil then state = true end
    TriggerClientEvent("loadingscreen:stateResponse", src, state)
  end
end)

RegisterNetEvent("loadingscreen:setState")
AddEventHandler("loadingscreen:setState", function(state)
  local src = source
  local identifier = GetPlayerIdentifier(src, 0)
  if identifier then
    LoadingScreenStates[identifier] = not not state
  end
end)

-- Exports pour autres ressources
exports("getLoadingscreenState", function(identifier)
  local state = LoadingScreenStates[identifier]
  if state == nil then state = true end
  return state
end)

exports("setLoadingscreenState", function(identifier, state)
  LoadingScreenStates[identifier] = not not state
  return true
end)

