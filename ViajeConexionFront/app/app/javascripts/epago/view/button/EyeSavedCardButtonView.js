import ElementBaseBehavior from "../../element/behavior/ElementBaseBehavior";
import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";

export default class EyeSavedCardButtonView extends ElementBaseBehavior{
    constructor(config){
        super();
        this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
        if(this.config.containerView){
            this.containerView=this.config.containerView;
        }else{
            throw Error('EyeSavedCardButtonView constructor requires a containerView in config parameter');
        }
        this.initButton();
        this.bindEvents(this.button);
    }
    initButton(){
        var me=this,
            element = DOMHelper.querySingleElement(
                this.containerView.getEl(),
                this.config.selectors.button
            );
        if(element){
            me.button=element;
        }else{
            throw Error('EyeSavedCardButtonView button is not present');
        }
    }
    onClick(element){
        super.onClick(element);
        
        var me=this,
            config=me.config,
            listeners=config.listeners?config.listeners:{},
            doEyeSavedCardAction=listeners.doEyeSavedCardAction?listeners.doEyeSavedCardAction:ObjectHelper.emptyFunction;
            doEyeSavedCardAction();
    }
}
const DEFAULT_CONFIG={
    selectors:{
        button: '[epago-identifier=eye-button-savedcard]'
    }
}