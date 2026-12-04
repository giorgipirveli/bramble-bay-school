// Each line is one worked companion to the same week in the curriculum atlas.
// Different controls are used for route making, source handling, procurement, cash timing,
// testing rules, arranging a process and running a controlled experiment.
(() => {
  const route=(title,goal,start,via,end,walls,unit)=>({kind:'route',title,goal,start,via,end,walls,unit});
  const cards=(title,goal,bins,a,b)=>({kind:'cards',title,goal,bins,a,b});
  const order=(title,goal,parts)=>({kind:'order',title,goal,parts});
  const supply=(title,goal,unit,cost,load,target,limit)=>({kind:'supply',title,goal,unit,cost,load,target,limit});
  const cash=(title,goal,open,income,bill,extra,due)=>({kind:'cash',title,goal,open,income,bill,extra,due});
  const rule=(title,goal,label,cut,values,equals)=>({kind:'rule',title,goal,label,cut,values,equals});
  const lab=(title,goal,x,y,units,values)=>({kind:'lab',title,goal,x,y,units,values});
  const join=(left,right)=>[left.split('|'),right.split('|')];
  const source=(title,goal,left,right,a,b)=>cards(title,goal,[left,right],...join(a,b));
  const chain=(title,goal,parts)=>order(title,goal,parts.split('|'));
  const map=(title,goal,start,via,end,walls,unit=1)=>route(title,goal,start,via,end,walls,unit);
  const A=[
    supply('The packing relay','Two crews quote different times for a whole batch. Pack the rush order before the deadline.','parcels',[6,8],[18,20],54,19),
    map('The library parcel','Take the parcel past the returns desk and reach the reading room. Use the scale on your route slip.',15,11,3,[6,7,8],2),
    chain('A route you can hear','Build spoken directions for a reader who starts at the entrance facing the striped wall. The book is beyond the lift.','Find the entrance stripe|Follow the stripe to the lift|Turn toward the raised circle|Stop at the book beside the circle'),
    map('The wrong turn','A reader missed the turn at the map rail. Drive the revised route through the rail and on to the story desk.',4,12,16,[7,8,13],3),
    source('Two voices at the lending desk','The borrowing guide explains a rule. A poster tries to persuade readers to join. Return each line to its author.','Service guide','Invitation poster','Borrow for seven days|Return at the desk|Renew before the due date','Join our story club|Bring a friend on Friday|Discover your next adventure'),
    chain('The interview microphone','Make a visitor interview that leaves room for an unexpected answer. Ask in your own words after the rehearsal.','Greet the visitor|Ask what happened on their last visit|Follow up on the detail they gave|Repeat their meaning for a check'),
    source('What the visitor actually said','A visitor described their own journey. Pin direct testimony apart from your interpretation.','Visitor’s words','Our inference','“I waited by the blue door.”|“I asked twice.”|“I left at noon.”','The sign may be confusing.|The queue might be too long.|A later opening could help.'),
    source('The missing library book','Decide which evidence records an observed obstacle and which is a proposed improvement.','Observed obstacle','Suggested change','Three visitors pulled the locked door.|The label was hidden behind a box.|The bell could not be heard outside.','Move the sign to eye level.|Add a second bell.|Put a tactile marker on the door.'),
    map('Request to return','Walk the whole borrowing process. Visit the pickup station before returning the book. Each move counts as an action.',0,13,5,[3,7,11],1),
    chain('The booking machine','Construct a keyboard booking flow. A title must be found before it can be reserved. A reader must hear the final result.','Focus the search box|Enter the title|Activate Reserve on the matching result|Announce the reservation'),
    lab('The label retest','Compare the time to find a title on two layouts. Keep the reader group fixed while changing the label.','Label version','Reader group','seconds',[[28,42,33],[19,27,24],[22,29,26]]),
    source('One visitor, two claims','Keep claims warranted by this model trial apart from promises requiring more evidence.','Trial supports','Needs another test','One reader finished the new route.|The second run took fewer steps.|The key named each pictured control.','Every visitor will finish faster.|The entrance works in every language.|Nobody will need assistance.'),
    supply('The half-cup kitchen','Fill a café order using whole prepaid batches. Count the half-cup servings and stay inside the model budget.','half-cup servings',[3,5],[4,7],15,12),
    chain('Inside the model cell','Follow a simple model of a protein made for export. Assemble the journey from instructions to release.','Use instructions from the nucleus|Build the protein at a ribosome|Package it for transport|Release it through the cell membrane'),
    source('A key you can feel','Separate cues that still work in a monochrome or tactile cell diagram from cues that depend entirely on colour.','Works without colour','Colour alone','Raised ring|Dotted outline|Spoken label','Green fill only|Red tint only|Blue highlight only'),
    source('The model in the gallery','A labelled model can show relative position and parts. Distinguish features visible in this model from living processes it cannot show.','Inspect the model','Needs further evidence','Label on the boundary|Position of the nucleus marker|Shape of the model wall','How fast a real cell grows|How frequently a real cell divides|How glucose moves over time'),
    lab('The marble ramp','Compare model travel distances. Change release height and keep the ball and surface setting the same.','Release height','Surface','cm',[[22,17,12],[39,29,21],[58,42,30]]),
    lab('The curator’s light meter','Choose one location and compare the same display with three shade positions. Record the readings as model data.','Shade position','Location','lux',[[280,240,205],[198,167,136],[114,87,69]]),
    chain('The logging loop','Wire a logger that keeps a location label separate from numeric readings. Retain each entry before advancing.','Select the location label|Read the sensor as a number|Append label and value to the log|Advance the clock and repeat'),
    rule('The missing light reading','Route every numeric reading below the curator’s threshold to CHECK. The dash is missing and must be held.','lux',50,[32,49,50,67,null],false),
    lab('The unusual reading','Compare replicate light readings including an unusually bright third reading. Sort a row to find its median before explaining the range.','Shade position','Trial','lux',[[28,31,96],[22,24,81],[17,19,70]]),
    rule('Repair the exhibit logger','The repaired logger holds missing input and flags values at or below the stated light limit. Try the equality case.','lux',40,[36,40,null,43,57],true),
    cash('A repair shop’s first ledger','Record the completed but unpaid repair only when the customer pays. The parts invoice is due on day two.',12,18,17,6,2),
    cash('Replace the worn cutter','Try buying a cutter for the desk before and after the repair payment. Keep the desk able to pay its promised invoice.',17,19,21,9,2),
    cash('The treasurer’s handover','An order and a tool both have value, but neither is available cash until a payment arrives. Keep each daily balance visible.',15,24,19,11,2),
    lab('The invitation press','Time the same reader group on two invitation designs. Distinguish a legible prototype from a change in the test audience.','Invitation layout','Reader group','seconds',[[34,49,40],[24,32,29],[19,26,25]]),
    source('The feedback counter','Sort what the visitor managed to do from what they would like you to change.','Visitor action','Visitor request','Found the date.|Missed the quiet entrance.|Read the large heading.','Please move the time up.|Please add an audio cue.|Please show the return path.'),
    chain('Return a design to its reader','Show that a revision came from a reader’s experience. Test on fresh eyes before making your claim.','File the first attempt|Attach the reader’s specific comment|Change the feature they struggled with|Try the revision with a new reader'),
    supply('The kit carton order','Two cartons can hold the same number of kits but use different quantities of card. Fit the order under a material limit.','kit places',[10,12],[6,6],24,41),
    map('Access across town','Trace the farther neighborhood’s route through a service stop. Explain the distance you can measure and one barrier the map omits.',19,2,10,[7,8,13,16],100),
    supply('A town purchase','Buy whole service improvements. Reach the promised number of new places within the committee’s 120 credits.','new places',[24,36],[15,19],72,120),
    supply('The competing offers','One offer serves more people per purchase. Compare reach per credit as you place whole orders.','visits served',[20,32],[12,21],60,100),
    supply('The ten-credit shock','One supplier raised its package price by ten credits. Rebuild a proposal that still covers the public promise.','new places',[25,40],[15,21],56,100),
    supply('Hand over the town plan','A new neighborhood needs service. Assemble a fresh allocation, then tell the committee which priority receives less.','new places',[18,29],[11,19],64,106)
  ];
  const B=[
    map('Water survey boat','Reach the survey pier by way of the pumping station. A map step represents 200 metres.',0,7,19,[3,8,11,16],200),
    cash('Payday on the quay','Move the receipt date and postpone an optional purchase. Inspect the balance when rent becomes due.',14,27,24,8,2),
    cash('A late payment','Find a schedule that keeps the household above zero when its bill comes due. Calculate the shortfall in the failed trial.',10,26,23,9,2),
    cash('Same income, different week','Test the new family’s dates. The total income stays the same in every replay.',19,28,26,12,1),
    lab('The price dial','Read three successive prices for an item. Compare each change with its own starting value. Use the same item for the comparison.','Date','Item','credits',[[40,60,80],[50,75,100],[40,60,80]]),
    source('A household’s priorities','This fictional family chooses rent and transport to work as essentials and has named three upgrades it can delay. File its own choices.','Essential now','Can postpone','Rent|Bus fare to work|Basic food order','Replace a working lamp|New game controller|Larger wall display'),
    cash('The fixed-cost shelf','The household has a fixed bill even when the payment date moves. Choose when an optional purchase can go through.',22,36,32,16,2),
    lab('What a loan costs','Compare simple interest in credits at three terms for the same principal. At 5 percent annually, columns represent principals of 100, 200 and 400 credits.','Term in years','Principal group','credits interest',[[5,10,20],[10,20,40],[15,30,60]]),
    cash('Two payment calendars','Keep the income total fixed. Watch the lowest balance when the pay date crosses the due date.',21,34,30,14,1),
    cash('The household hearing','Present a calendar for a fresh household, with its urgent bill paid and a positive end balance. Rehearse what to postpone.',18,31,27,13,2),
    map('Follow one drop','Route the model water through a storage pond before it reaches the outlet. The walls stand for higher ground.',0,12,18,[2,7,8,16],50),
    rule('The rain chart','A dash is a missing reading. Hold it out of the rainfall chart. Flag readings at or below the low-rain threshold.','mm',6,[1,6,null,9,14],true),
    source('The diagram editor','Label the observation separately from a causal explanation the drawing alone cannot establish.','Recorded together','Possible explanation','Flow and rain rose on Tuesday.|Both gauges fell on Friday.|Readings differ between hills.','A blocked drain caused the rise.|The hill slope explains everything.|One gauge changed the weather.'),
    chain('Start the room model','Assemble the model from a new temperature reading to a visible output. The display must use the updated state.','Read the outside temperature|Validate its unit and range|Update the room state|Display the new room temperature'),
    lab('Shade over the room','Run a controlled comparison of shade positions during the same weather condition. Record the model room temperature.','Shade setting','Weather trace','°C',[[29,33,36],[26,29,32],[24,27,29]]),
    rule('A repair on the thermostat','Make a controller that calls for heat strictly below the set point. Missing signals go on hold.','°C',18,[12,17,18,25,null],false),
    chain('The particle theatre','Trace the model as a solid warms and melts. All four steps retain the original particle count.','Set out the original solid|Add energy to the model|Let particles move past one another|Recount the same particles in the liquid'),
    lab('The room audit','Compare model electricity use for different control settings with a fixed occupancy group. Keep your baseline.','Control setting','Occupancy group','Wh',[[80,100,120],[63,78,94],[58,70,82]]),
    rule('Switch the heater','The model heater should switch on at or below the set point. Compare the on-count with the total valid inputs.','°C',20,[16,20,22,23,null],true),
    lab('Replay the weather','Try two control designs against the same weather trace before reporting savings.','Controller','Weather trace','Wh',[[76,94,115],[61,78,93],[56,71,88]]),
    rule('The sudden cold input','The alert should appear below 12 degrees. A reading of zero is valid. Treat a missing report separately.','°C',12,[0,11,12,17,null],false),
    lab('Savings at the edge','Estimate the range of model energy use. Pick one weather trace to compare controllers, then check whether the change holds elsewhere.','Controller design','Weather trace','Wh',[[50,67,105],[44,53,82],[40,49,86]]),
    source('Who made the sample?','Sort a convenience approach from an approach using a defined frame and random selection.','Convenience sample','Random selection','Ask the first three visitors.|Ask whoever replies today.|Survey only the nearest street.','Draw numbered addresses from a hat.|Shuffle the full list before selecting.|Use random draws from all blocks.'),
    lab('Bags on the sampling bench','Compare model counts of blue draws across sample sizes. Each row contains three independent supplied runs, with replacement; sizes are 10, 20 and 40.','Sample size','Run','blue draws',[[3,6,7],[9,8,12],[18,21,19]]),
    source('The absent households','Separate what a voluntary kiosk survey measured from what it cannot establish about everyone in town.','Supported','Beyond this sample','Eight respondents used the tap.|Two replies mentioned a long walk.|Ten completed cards were counted.','Everyone can reach this kiosk.|Nonrespondents have identical needs.|A preference proves actual water use.'),
    source('The caption bench','Distinguish an inspectable visual detail from an inferred story about a person.','Visible detail','Unverified inference','Two bicycles are by a wall.|A red lamp is on.|A person holds a folded map.','The owner is late for work.|The person feels lost.|Both bicycles are abandoned.'),
    source('The basin evidence desk','Identify source metadata separately from decisions made in the fictional town exercise.','Historical source metadata','Classroom model','Document dated 1922|Colorado River basin|Text of a compact','One hundred blue counters|Four classroom user groups|A dry-year card in the game'),
    source('Whose voice is missing?','Keep a source observation separate from a question to ask another affected group.','Observation in our record','Question still open','One speaker describes irrigation.|The second speaker describes deliveries.|A signature is present on the copy.','Who was heard elsewhere?|What did unrepresented residents need?|Whose seasonal use was omitted?'),
    chain('The briefing card','Prepare a source card before negotiating with fictional terms. Make later interpretation traceable.','Identify the historical document|Quote a specific clause|Attribute an interpretation to its speaker|Label fictional terms separately'),
    supply('The water gates','Move water to model distribution gates. A delivery batch serves the displayed number of plots. Protect the flow limit when ordering releases.','plots served',[10,18],[5,8],46,100),
    lab('The dry-year graph','Read the simulated flow for different seasons. Compare dry and wet years at the same season before proposing a release.','Year type','Season','flow tokens',[[40,32,27],[71,59,52],[99,86,74]]),
    chain('The negotiating table','Build a fair opening exchange. Hear the other role’s answer before summarizing its position.','State your role and need|Ask an open question|Hear the other role’s reply|Check your summary with that role'),
    supply('The low-flow amendment','A dry year reduces deliveries. Choose whole releases to meet the revised service target under the new ceiling.','plots served',[9,14],[6,10],36,54),
    supply('The signed agreement','A new user arrives. Recalculate a workable release and explain which existing use will have to wait.','plots served',[8,13],[5,9],38,58)
  ];
  const C=[
    lab('Where the offers cross','Offers cost 12 + 2n and 4 + 3n credits. Inspect their costs at batch sizes 4, 8 and 12. Row three shows their difference A minus B.','Offer or difference','Batch size','credits',[[20,28,36],[16,28,40],[4,0,-4]]),
    source('A claim under glass','Sort what a tester directly recorded from what the product team promises.','User record','Design claim','The handle slipped twice.|Setup took four minutes.|The reader enlarged the label.','Everyone will find it easy.|The handle never slips.|The service is twice as fast.'),
    source('The neutral interview','Separate questions that leave the answer open from questions that build in a preference.','Open question','Leading question','What happened next?|Which part took time?|How did you find the exit?','Wasn’t our map better?|You liked the handle, right?|Wouldn’t everyone want this?'),
    chain('Reopen the research brief','A fresh complaint conflicts with your first account. Make a traceable revision.','File the original claim|Attach the new complaint|Check both against the trial record|Limit or revise the conclusion'),
    lab('The ripple recorder','Inspect measured crests for different wave settings while the observation interval stays fixed. Count crests across the same setting before comparing rows.','Source setting','Repeated run','crests in 4 seconds',[[4,4,4],[8,8,8],[12,12,12]]),
    source('A useful inconvenience','Separate observations of actual use from forecasts about who might use a service.','Observed use','Forecast','Two groups signed in.|A visitor returned the card.|The last slot stayed empty.','Most visitors will subscribe.|Attendance should double.|The guide might save time.'),
    cash('The rehearsal desk opens','Choose a payment schedule for a mock rehearsal service. Pay the room and optional printing without a negative cash day.',24,40,39,13,2),
    supply('Find the viable batch','Place service batches within the trial credit limit and fill the promised number of rehearsal uses. Calculate cost per filled place.','rehearsal uses',[12,21],[5,10],23,54),
    source('Count what happened','Build the use ledger. Keep completed actions separate from expressed interest.','Recorded use','Interest only','A booking was redeemed.|The reader completed the route.|A loan was returned.','A visitor tapped Like.|A friend said they might come.|Someone asked for the price.'),
    cash('The forecast missed','Model the cash impact of late customer payment after a booked studio period. Check the closing balance and the worst day.',20,37,33,10,2),
    lab('The break-even desk','Compare fixed costs of 24, 36 and 48 credits. Each column has a contribution of 2, 3 or 4 credits per use. Inspect the uses needed for break-even.','Fixed cost group','Contribution group','uses',[[12,8,6],[18,12,9],[24,16,12]]),
    map('Move the spotlight','Program a path past the stage mark to the new position without cutting through the scenic flats.',15,7,4,[6,11,13],2),
    map('The accessible aisle','Route through an accessible aisle. Compare its grid distance with the diagonal a performer marked on the floor plan.',4,12,15,[3,8,11],3),
    map('Repair the stage mark','A mark moved during rehearsal. Rebuild the route through its corrected position, then send the new coordinates to a partner.',1,13,19,[7,8,12],2),
    lab('The trait sample bench','Inspect fictional counts of one visible trait in samples of 8, 16 and 32 model offspring. Compare replicates at a fixed sample size.','Sample size','Replicate','marked tokens',[[2,4,5],[6,8,10],[14,16,19]]),
    rule('The sign reader','The simplified rule marks low-contrast signs for human review strictly below its threshold. Track both types of classification error in a fresh trial.','contrast units',6,[2,5,6,8,null],false),
    chain('Seal a test set','Set aside examples before tuning the rule. Do not let model-building choices see the held-out trial.','Define the sign classes|Label the examples|Reserve a separate test set|Tune only on the remaining examples'),
    rule('The error matrix','One sensor predicts that readings at or below the cutoff warrant review. Compare its flags with the agreed numerical rule.','signal units',5,[1,4,5,7,null],true),
    lab('The contrast groups','Each row is a contrast group; the three sets contain ten signs each. Compare error counts against those equal denominators.','Contrast group','Set of ten','errors',[[5,4,6],[2,3,2],[1,0,1]]),
    rule('A fresh sign batch','Repair a threshold rule that misroutes a sign exactly at the limit. Keep the previously unseen empty value out of the pass count.','contrast units',8,[3,7,8,11,null],false),
    rule('The careful model card','An operator must be able to hold a missing result. Route valid weak signals at or below threshold for review.','signal units',4,[1,4,5,9,null],true),
    source('The film archive','Sort metadata a film catalog can record from guesses about a viewer or subject. Consult the credited film pair in the year map.','Catalog field','Interpretation to investigate','Date listed in the record|Camera location in the description|Name of the film collection','Everyone outside the frame agreed.|The street felt safe to everyone.|The camera captured every neighborhood.'),
    source('Beyond the camera','Put descriptions of visible evidence on one rail and inferences requiring another account on the other.','What a frame shows','Claim needing another source','A cart crosses the street.|Two windows are boarded.|A crowd stands beside the road.','Every shop had reopened.|All residents could return.|The crowd shared one opinion.'),
    chain('The curator’s caption','Before releasing a caption, distinguish the source from the interpretation and invite a correction.','Identify the original film|Describe one visible detail|Attribute the interpretation|Revise after a reader’s challenge'),
    lab('Shade at the festival','Compare event attendance in three shade settings by weather group. The supplied association alone cannot establish a cause.','Shade setting','Weather group','visitors',[[22,17,10],[29,22,14],[33,27,19]]),
    map('Cross the town habitat','Route the walking path through a review stop while keeping the marked habitat cells clear. Count the distance.',15,2,14,[6,7,12,18],25),
    map('The unseen corner','Navigate via the overlooked corner before returning your observation to the planning desk. Measure the detour.',0,18,4,[2,7,12,15],20),
    source('The clerk’s source table','Separate values measured during a walk from estimates supplied by a plan.','Site observation','Plan estimate','The gate was 2 metres wide.|Six people stopped at the step.|The walk took 8 minutes.','The path might serve 80 visitors.|The canopy should cool the square.|The change could reduce queues.'),
    supply('Set the town-square brief','Fund improvements in whole lots. Meet the stated access target inside the public budget. Record a second criterion the model omits.','access places',[16,25],[7,12],40,90),
    source('Whose priority?','Sort a speaker’s stated priority from your group’s inference about their motives.','Stated priority','Our inference','“Keep the path step-free.”|“Keep the market open.”|“Keep shade on this corner.”','They dislike all change.|They never visit the square.|They speak for every visitor.'),
    supply('Price the square','Compare estimated access places against real model expenditure. Inspect the cost of meeting the same target with two mixes.','estimated places',[17,28],[8,14],52,110),
    chain('The public display','Build an accessible presentation before the hearing. Check that a listener can follow the evidence without relying on colour.','Name the claim|Label the figures and units|Prepare an equivalent spoken description|Test the explanation with a listener'),
    supply('The contested hearing','A revised offer changes the affordable mix. Show the losing proposal and defend a feasible amendment.','access places',[19,31],[8,15],48,112),
    source('The final decision memo','Put the documented result on the evidence rail. Keep the losing proposal and unresolved questions visible as dissent.','Recorded result','Unresolved or dissent','The vote was recorded.|The revised spend fits the limit.|The second route was tested.','One group still wants another stop.|Winter demand remains uncertain.|Some future visitors were absent.')
  ];
  const years={11:A,12:B,13:C};
  years[11][0].currency='work periods';
  const protocols={11:{18:'column',21:'shadeStats'},12:{5:'price',8:'interest',22:'savings',31:'yearEnds'},13:{1:'offers',5:'waves',15:'replicates',19:'groupErrors',25:'column'}};
  for(const [age,weeks] of Object.entries(protocols))for(const [week,protocol] of Object.entries(weeks)){
    years[age][Number(week)-1].protocol=protocol;
  }
  // Each transfer gives a different person a different item to hand over.
  function transfer(age,week,goal,parts,receipts){
    years[age][week-1].transfer={goal,parts:parts.split('|'),receipts:receipts.split('|')};
  }
  transfer(11,3,'The lift is closed. Repair an audio route from the bell to the story shelf using the handrail and the raised star.',
    'Start beside the entrance bell|Follow the handrail to its end|Turn toward the raised star|Stop at the shelf below the star',
    'Entrance identified by sound|End of rail reached|Star located by touch|Story shelf reached');
  transfer(11,6,'A newcomer missed the ferry notice. Get their own account and check your understanding. Rehearse a greeting in another language.',
    'Greet the new passenger|Ask about the last crossing they tried to catch|Ask what happened after the event they described|Read back their account for correction',
    'Passenger welcomes the conversation|Firsthand account collected|Sequence clarified|Speaker confirms the account');
  transfer(11,10,'A reader using only a keyboard wants the atlas called Night Sky. Repair the reservation so they hear which title was held.',
    'Focus the title finder|Type Night Sky and open its result|Activate Hold on Night Sky|Announce that Night Sky is on hold',
    'Finder has keyboard focus|Night Sky appears in the result|Hold attached to the right title|Reader hears the confirmation');
  transfer(11,14,'An illustrated cell has made a protein for export. Repair its journey from the ribosome to the outside of the cell.',
    'Finish the protein at the ribosome on the rough ER|Move the protein in a vesicle to the Golgi|Sort it into an outgoing vesicle|Fuse the vesicle with the outer membrane',
    'Protein ready to travel|Protein reaches the Golgi|Outgoing package carries the protein|Protein released outside the cell');
  transfer(11,19,'A second logger stores sound levels at the quay. Repair the handover so every numbered reading keeps its own place and time.',
    'Capture the quay location label|Read the sound level and clock|Append place, time and level as one entry|Advance to the next sampling interval',
    'Location held separately|Numeric level and time captured|Complete entry stored|New interval begins');
  transfer(11,28,'A new reader missed the time printed on a ferry invitation. Hand over a tested change and credit the person who suggested it.',
    'Keep the first invitation|Attach the reader’s account of the missed time|Enlarge the time and credit the reader’s idea|Give the revision to a different reader',
    'First version available|Design problem evidenced|Credited revision available|Fresh reading observed');
  transfer(12,14,'The hall display showed yesterday’s temperature. Repair its next update using a new reading in degrees Celsius.',
    'Read the new hall sensor value|Check that the unit is Celsius and the value is valid|Replace the old temperature in memory|Display the newly stored temperature',
    'New input received|Value validated|State now holds the new reading|Display shows current state');
  transfer(12,17,'The supplied model now cools a liquid until it solidifies. Keep track of the same particles throughout.',
    'Count particles in the starting liquid|Remove energy from the model|Arrange the same particles in fixed positions|Check the final count against the starting count',
    'Initial particle count recorded|Model loses energy|Solid arrangement visible|Count conserved');
  transfer(12,29,'Another team changes the classroom water tokens. Repair its briefing so a reader can distinguish the historical record from the proposed rule.',
    'Credit the historical document|Copy the relevant historical wording|Name who interpreted that wording|Mark the new token rule as a classroom proposal',
    'Record identified|Wording preserved|Interpretation attributed|Proposal clearly separate');
  transfer(12,32,'A fishing crew and a grower disagree about a low-flow week. Prepare one exchange and rehearse the clarifying question in another language.',
    'Name the fishing crew’s need|Ask the grower which part of the week matters most|Listen to the grower’s answer|Check your account of the answer with the grower',
    'Need on record|Specific question asked|Other role heard|Summary checked');
  transfer(13,4,'The first memo says everyone could find the quiet entrance. A visitor reports that a sign was hidden. Repair the research record.',
    'Save the dated original memo|Attach the visitor’s new report|Compare both accounts with the entrance trial|Narrow the claim to the visitors actually observed',
    'Original claim preserved|New account traceable|Evidence compared|Revised scope documented');
  transfer(13,17,'A new drawing style has arrived. Prepare a new held-out trial while resolving a disagreement about its labels.',
    'Agree what each category means|Compare independent labels and resolve disagreements|Lock away examples of the new drawing style|Tune the classifier using the remaining examples',
    'Categories documented|Labels reconciled|Fresh test set sealed|Tuning stays outside the test set');
  transfer(13,24,'A still shows two bicycles by a wall. Repair a spoken caption after a listener questions the claim that their owners were late.',
    'Credit the source of the still|Describe the two visible bicycles|Attribute the late-owner story to its speaker|Revise the spoken caption to mark that uncertainty',
    'Source can be checked|Visible detail described|Interpretation identified|Revised audio script ready');
  transfer(13,32,'The hearing moves to audio. Prepare a spoken account of the habitat route and rehearse its short summary in another language.',
    'State what the route measurement supports|Give the measured distance and units|Describe the path and protected cells aloud|Ask a listener to retell the claim and check it',
    'Claim stated|Quantity interpretable|Map has a spoken equivalent|Listener comprehension checked');
  window.TideTableCases=years;
})();
