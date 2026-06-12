// import SelectElementBaseBehavior from "../../element/behavior/SelectElementBaseBehavior";
// import ObjectHelper from "../../helpers/ObjectHelper";
// import DOMHelper from "../../helpers/DOMHelper";

// export default class ActionSelectView extends SelectElementBaseBehavior{
//     constructor(config){
//         super();
//         this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
//         if(this.config.containerView){
//             this.containerView=this.config.containerView;
//         }else{
//             throw Error('ActionSelectView constructor requires a containerView in config parameter');
//         }
//         this.initSelect();
//         this.bindEvents(this.select);
//     }
//     initSelect(){
//         var me=this,
//             element = DOMHelper.querySingleElement(
//                 this.containerView.getEl(),
//                 this.config.selectors.select
//             );
//         if(element){
//             me.select=element;
//         }else{
//             throw Error('ActionSelectView select is not present');
//         }
//     }
//     onChange(element){
//         super.onChange(element);
//         var me=this,
//             config=me.config,
//             listeners=config.listeners?config.listeners:{},
//             doAction=listeners.doAction?listeners.doAction:ObjectHelper.emptyFunction;
//             doAction();
//     }
// }
// const DEFAULT_CONFIG={
//     selectors:{
//         // select: '[epago-identifier=action-select]'
//         select: '[epago-identifier=saved-card]'
//     }
// }