(() => {
  function setup(controls) {
    const steps = [...controls.querySelectorAll('button')]
    function select(step) {
      for (const film of document.querySelectorAll('.workflow-film video')) film.pause()
      for (const button of steps) {
        button.setAttribute('aria-pressed', String(button === step))
        document.getElementById(button.getAttribute('aria-controls')).hidden = button !== step
      }
    }
    steps.forEach(button => button.addEventListener('click', () => {
      select(button)
      if (controls.classList.contains('scenario-switch')) {
        history.replaceState(null, '', '#' + button.getAttribute('aria-controls'))
      }
      window.dispatchEvent(new Event('scroll'))
    }))
    select(steps[0])
    controls.hidden = false
    return id => {
      const step = steps.find(button => button.getAttribute('aria-controls') === id)
      if (step) select(step)
      return Boolean(step)
    }
  }
  setup(document.querySelector('.quote-example .quote-switch'))
  const orderSteps = document.querySelector('.order-steps')
  if (orderSteps) setup(orderSteps)
  const controls = document.querySelector('.scenario-switch')
  const reveal = controls && setup(controls)
  const anchors = {overview:'project', 'template-rules':'rules', 'staff-trial':'zhihui', agent:'rules'}
  function followLink() {
    const hash = location.hash.slice(1)
    const id = Object.hasOwn(anchors, hash) ? anchors[hash] : hash
    if (reveal && reveal(id)) document.getElementById('scenarios').scrollIntoView()
    else if (hash !== id) document.getElementById(id)?.scrollIntoView()
  }
  window.addEventListener('hashchange',followLink)
  for (const box of document.querySelectorAll('.workflow-film')) {
    box.addEventListener('toggle', () => { if (!box.open) box.querySelector('video').pause() })
  }
  followLink()
})()
