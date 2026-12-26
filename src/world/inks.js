// Every colour on the site comes from this ink shelf.
export const INK = {
  paper: '#f7e8c8',
  ink: '#1b1326',
  red: '#ee3b24',
  blue: '#2036b4',
  gold: '#f8b51e',
  sky: '#79b8ec',
  orange: '#f5801f',
  maroon: '#7c1733',
  teal: '#128272',
  pink: '#f8a5b4',
}

export const rgb = (name) => {
  const h = INK[name] || name
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
}
