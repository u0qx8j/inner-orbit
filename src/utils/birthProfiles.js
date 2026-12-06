const profilesKey = 'inner-orbit:birth-profiles'

export function readBirthProfiles() {
  const saved = localStorage.getItem(profilesKey)
  if (saved === null) return []
  const records = JSON.parse(saved)
  if (!Array.isArray(records) || records.some(profile => !profile ||
    !['id', 'name', 'date', 'time', 'timeZone', 'occurrence'].every(key => typeof profile[key] === 'string') ||
    !['self', 'friend'].includes(profile.kind))) {
    throw new Error('Saved birth profiles could not be read.')
  }
  return records
}

export function saveBirthProfile(profile) {
  const records = readBirthProfiles().filter(record => record.id !== profile.id && !(profile.kind === 'self' && record.kind === 'self'))
  const next = [...records, profile]
  localStorage.setItem(profilesKey, JSON.stringify(next))
  return next
}

export function removeBirthProfile(id) {
  const next = readBirthProfiles().filter(record => record.id !== id)
  localStorage.setItem(profilesKey, JSON.stringify(next))
  return next
}
