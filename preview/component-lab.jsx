// The page scripts/check-components.mjs drives: /ui's components wired together as an app wires
// them, to check behaviour (keyboard, focus, persistence, targets). check-ui.mjs checks the drawing.
import * as React from 'react'
import {createRoot} from 'react-dom/client'
import {Alert, AlertDescription, AlertTitle, AppShell, Button, Card, CardContent, CardTitle, Checkbox, DateField, Dialog, DialogBody, DialogClose, DialogContent,
  DialogDescription, DialogFooter, DialogTitle, Disclosure, DisclosureContent, DisclosureSummary, DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger, Empty, EmptyDescription, EmptyTitle, Field, FieldDescription, FieldLabel, FileUpload, Input, NativeSelect,
  PageHeader, SelectField, SiteHeader, TimeField, toast, ToastProvider, Toggle, WorkflowSteps} from '../dist/ui.js'
import {EditableTable} from '../dist/ui-table.js'
import {createAppearanceController} from '../dist/theme.js'

const options = [{value: 'food', label: 'Food'}, {value: 'travel', label: 'Travel'}]

function TextField({label, hint, value, onValueChange}) {
  const id = React.useId()
  return <Field><FieldLabel htmlFor={id}>{label}</FieldLabel><Input id={id} value={value} onChange={event => onValueChange(event.target.value)} />{hint && <FieldDescription>{hint}</FieldDescription>}</Field>
}
function Choice({label, hideLabel, value, onValueChange}) {
  const id = React.useId()
  return <Field><FieldLabel htmlFor={id} className={hideLabel ? 'sr-only' : undefined}>{label}</FieldLabel>
    <NativeSelect id={id} value={value} onChange={event => onValueChange(event.target.value)}>{options.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}</NativeSelect></Field>
}
function Tick({label, hideLabel, checked, onCheckedChange}) {
  return <Field orientation="choice"><FieldLabel variant="choice"><Checkbox checked={checked} onCheckedChange={onCheckedChange} /><span className={hideLabel ? 'sr-only' : undefined}>{label}</span></FieldLabel></Field>
}

function Pickers() {
  const [colour, setColour] = React.useState('red'), [size, setSize] = React.useState('m'), [date, setDate] = React.useState(''), [time, setTime] = React.useState('')
  const [later, setLater] = React.useState(''), [alarm, setAlarm] = React.useState(false)
  const now = new Date(), today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
  return <Card className="grid gap-5">
    <SelectField label="Colour" value={colour} onValueChange={setColour} options={[['red', 'Red'], ['blue', 'Blue']]} groups={[['More', [['green', 'Green']]]]} hint="Pick one." />
    <SelectField label="Size" layout="hidden" variant="quiet" size="small" value={size} onValueChange={setSize} options={[{value: 's', label: 'Small'}, {value: 'm', label: 'Medium'}]} />
    <DateField label="Due date" value={date} onValueChange={setDate} min={today} />
    <TimeField label="Time" value={time} onValueChange={setTime} />
    <div className="flex flex-wrap gap-3">
      <DropdownMenu>
        <DropdownMenuTrigger size="small">Snooze</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={() => setLater('tomorrow')}>Tomorrow</DropdownMenuItem><DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setLater('week')}>Next week</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Toggle pressed={alarm} onPressedChange={setAlarm} tone="error" size="small" aria-label="Alarm for the sample">{alarm ? 'Alarm on' : 'Alarm off'}</Toggle>
      <Button size="small" onClick={() => toast('Saved: sample note', 'It stays in this preview.')}>Save note</Button>
      <Button size="small" onClick={() => toast('Archived: sample note', undefined, {action: {label: 'Undo', onAction: () => setLater('undone')}})}>Archive note</Button>
    </div>
    <p id="pickers" hidden>{JSON.stringify({colour, size, date, time, later, alarm})}</p>
  </Card>
}

const columns = [
  {accessorKey: 'description', header: 'Description', meta: {style: {minWidth: '500px'}}},
  {accessorKey: 'category', header: 'Category', cell: ({row, getValue, table}) => <Choice label={`Category for ${row.original.description}`} hideLabel value={getValue()} onValueChange={value => table.options.meta.update(row.id, {category: value})} />},
  {accessorKey: 'note', header: 'Note', meta: {className: 'whitespace-normal wrap-break-word', style: {width: '240px'}}, cell: ({getValue}) => <span className="line-clamp-2" title={getValue()}>{getValue()}</span>},
  {id: 'skip', header: 'Skip', cell: ({row, table}) => <Tick label={`Skip ${row.original.description}`} hideLabel checked={!!row.original.skip} onCheckedChange={skip => table.options.meta.update(row.id, {skip})} />},
]

// Dialogs opened from inside another popup, kept mounted while closed as an app's are.
function PopupDialogs() {
  const [open, setOpen] = React.useState(''), [store, setStore] = React.useState('one')
  const close = next => { if (!next) setOpen('') }
  const dialog = (id, title) => <Dialog open={open === id} onOpenChange={close}><DialogContent><DialogTitle>{title}</DialogTitle><DialogFooter><DialogClose>Cancel</DialogClose></DialogFooter></DialogContent></Dialog>
  return <div className="flex flex-wrap items-end gap-3">
    <DropdownMenu><DropdownMenuTrigger>Postpone</DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem>Tomorrow</DropdownMenuItem><DropdownMenuItem onClick={() => setOpen('date')}>Another date…</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
    <SelectField label="Shop" value={store} onValueChange={value => value === 'new' ? setOpen('shop') : setStore(value)} options={[{value: 'one', label: 'Shop one'}, {value: 'new', label: 'New shop…'}]} />
    {dialog('date', 'Postpone until')}{dialog('shop', 'New shop')}
  </div>
}

function Lab() {
  const [controller] = React.useState(() => createAppearanceController())
  const [appearance, setAppearance] = React.useState(controller.getPreference())
  React.useEffect(() => controller.subscribe(({preference}) => setAppearance(preference)), [controller])
  const [name, setName] = React.useState('Coffee'), [category, setCategory] = React.useState('food'), [ack, setAck] = React.useState(false)
  const [files, setFiles] = React.useState([]), [step, setStep] = React.useState('edit'), [open, setOpen] = React.useState(false), [locked, setLocked] = React.useState(false)
  const [rows, setRows] = React.useState([{id: 'first', description: 'Market', category: 'food', note: 'Two cartons of oat milk, a sack of flour, a dozen eggs, butter, three lemons and a jar of honey'}, {id: 'second', description: 'Bus', category: 'travel', note: 'Day pass'}])
  const update = (id, change) => setRows(current => current.map(row => row.id === id ? {...row, ...change} : row))
  const show = required => {setLocked(required); setOpen(true)}
  return <>
    <SiteHeader project="finance" appearance={appearance} onAppearanceChange={value => controller.setPreference(value)} />
    <AppShell brand={<span>Component lab<small>Shared recipes</small></span>} footer="Central source"
      navigation={[{id: 'imports', label: 'Imports', href: '#imports', active: true}, {id: 'activity', label: 'Activity', href: '#activity'}]}>
      <div className="grid gap-6 content-start *:min-w-0">
        <PageHeader eyebrow="Components" title="Review workspace" description="Keyboard, mobile and appearance checks." />
        <WorkflowSteps steps={[{id: 'edit', label: 'Categorize'}, {id: 'confirm', label: 'Confirm'}]} value={step} onValueChange={setStep} />
        <Card className="grid gap-5">
          <TextField label="Description" value={name} onValueChange={setName} hint="Keep bank details unchanged." />
          <Choice label="Default category" value={category} onValueChange={setCategory} />
          <Tick label="I reviewed the changes" checked={ack} onCheckedChange={setAck} />
          <FileUpload label="Upload statements" accept=".csv" multiple onFilesChange={setFiles} hint="CSV files only." />
          <p id="state" hidden>{JSON.stringify({name, category, ack, step, files: files.map(file => file.name)})}</p>
        </Card>
        <Pickers />
        <Card id="outer-card"><CardTitle>Monthly costs</CardTitle><Card variant="flat" id="flat-card"><CardContent>A section inside the card.</CardContent></Card></Card>
        <Alert tone="warning"><AlertTitle>Review before saving</AlertTitle><AlertDescription>Confirm uncategorized items explicitly.</AlertDescription></Alert>
        <EditableTable data={rows} columns={columns} getRowId={row => row.id} label="Review items" caption="Editable categories" meta={{update}} />
        <p id="rows" hidden>{JSON.stringify(rows)}</p>
        <Disclosure><DisclosureSummary>Technical details</DisclosureSummary><DisclosureContent><p>The source columns are preserved.</p></DisclosureContent></Disclosure>
        <div className="flex flex-wrap gap-3">
          <Button variant="primary" onClick={() => show(false)}>Open confirmation</Button><Button onClick={() => show(true)}>Open required confirmation</Button><Button loading>Saving</Button>
        </div>
        <Dialog open={open} onOpenChange={setOpen} dismissible={!locked}>
          <DialogContent>
            <DialogTitle>Save these decisions?</DialogTitle><DialogDescription>Only the explicit save action submits the changes.</DialogDescription>
            <DialogBody><TextField label="Note" value={name} onValueChange={setName} /><DateField label="Review on" value="" onValueChange={() => {}} /></DialogBody>
            <DialogFooter><DialogClose>Cancel</DialogClose><Button variant="primary" onClick={() => setOpen(false)}>Save decisions</Button></DialogFooter>
          </DialogContent>
        </Dialog>
        <PopupDialogs />
        <Empty><EmptyTitle>All caught up</EmptyTitle><EmptyDescription>No other items need review.</EmptyDescription></Empty>
      </div>
    </AppShell>
  </>
}
createRoot(document.getElementById('root')).render(<ToastProvider><Lab /></ToastProvider>)
