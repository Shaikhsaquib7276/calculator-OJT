const $ = s => document.querySelector(s)
const ops = ['+', '−', '×', '÷']
let numbers = [], current = '', done = false, log = []
const format = value => String(+value.toPrecision(12))

// Collapse products and quotients before summing signed terms.
function evaluate(tokens) {
  let term = Number(tokens[0]), sum = 0
  for (let i=1; i<tokens.length; i+=2) {
    const op = tokens[i], next = Number(tokens[i+1])
    if(op === '×') term *= next
    else if(op === '÷') term /= next
    else {
      sum += term
      term = op === '+' ? next : -next
    }
  }
  return sum + term
}
function render(label) {
  const expression = $('#expression')
  const tokens = [...numbers, current]
  expression.textContent = label ?? tokens.join(' ')
  expression.scrollLeft = expression.scrollWidth
  const value = !current && !numbers.length ? 0 : evaluate(current && current !== '-' ? tokens : numbers.slice(0,-1))
  const out = $('output')
  out.textContent = !Number.isFinite(value) ? 'Math error' :
    !numbers.length && current ? current : format(value)
  out.style.fontSize = 'min(58px,' + (124 / Math.max(1,out.textContent.length)) + 'vw,' + (465/out.textContent.length) + 'px)'
}
function press(key) {
  if(key === 'AC' || (done && /^[0-9.]$/.test(key))) {
    current = ''
    numbers = []
  }
  done = false
  if(/^[0-9.]$/.test(key)) {
    if(current.includes('e')) current = ''
    if(key === '.' && current.includes('.')) return
    if(key === '.' && (!current || current==='-')) current += '0'
    if(key!=='.' && /^-?0$/.test(current)) current=current.slice(0,-1)
    if(current.length<14) current += key
  } else if(key === '⌫') {
    if(current) current = current.includes('e') ? '' : current.slice(0,-1)
    else if(numbers.length) { numbers.pop(); current=numbers.pop() }
  } else if(key === '±') {
    current = current.startsWith('-') ? current.slice(1) : '-'+current
  } else if(key === '%' && current && current!=='-') {
    const base = ['+','−'].includes(numbers.at(-1)) ? evaluate(numbers.slice(0,-1)) : 1
    if(Number.isFinite(base)) current = format(base*Number(current)/100)
  } else if(ops.includes(key)) {
    if(current && current!=='-') {
      numbers.push(current,key)
      current=''
    } else if(key==='−' && !current) current='-'
    else if(numbers.length) { numbers[numbers.length-1]=key; current='' }
  } else if(key === '=' && current && current!=='-') {
    const tokens = [...numbers,current], value = evaluate(tokens)
    if(!Number.isFinite(value)) return
    current = format(value)
    numbers = []
    done = true
    const label = tokens.join(' ')+' ='
    log.unshift({label,result:current})
    return render(label)
  }
  render()
}
for(const key of 'AC ± % ÷ 7 8 9 × 4 5 6 − 1 2 3 + 0 . ⌫ ='.split(' ')){
  const button=document.createElement('button')
  button.textContent=key
  button.className=ops.includes(key)?'op':['AC','±','%'].includes(key)?'fn':''
  button.onclick=()=>press(key)
  $('#keys').append(button)
}
const modal=$('dialog')
document.onkeydown=e=>{
  if(modal.open || e.ctrlKey || e.metaKey || e.altKey) return
  if(e.key==='Enter' && document.activeElement.matches('button:focus-visible') && document.activeElement.id==='historyBtn') return
  const key=({Enter:'=',Escape:'AC',Backspace:'⌫','/':'÷','*':'×','-':'−'})[e.key] || e.key
  if(/^[0-9.%+=]$/.test(key)||ops.includes(key)||['AC','⌫'].includes(key)){
    e.preventDefault()
    press(key)
  }
}
function showHistory(){
  $('#list').textContent=log.length?'':'No calculations yet.'
  for(const {label,result} of log){
    const row=document.createElement('button')
    row.textContent=label+' '+result
    row.onclick=()=>{ numbers=[]; current=result; done=true; render(label); modal.close() }
    $('#list').append(row)
  }
  modal.showModal()
}
$('#historyBtn').onclick=showHistory
$('#closeBtn').onclick=()=>modal.close()
$('#clear').onclick=()=>{log=[];showHistory()}
