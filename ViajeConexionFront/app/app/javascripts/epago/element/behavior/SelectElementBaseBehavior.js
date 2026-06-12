import ObjectHelper from "../../helpers/ObjectHelper";

export default class ElementBaseBehavior{

    bindEvents(element){
        var me=this;
        if(element){
            element.addEventListener('focus',function(){
                me.onFocus(element);
            });
            element.addEventListener('blur',function(){
                me.onBlur(element);
            });
            element.addEventListener('click',function(){
                me.onClick(element);
            });
            element.addEventListener('change',function(){
                me.onChange(element);
            });
        }else{
            throw Error('element is not present');
        }
    }
    onFocus(element){
        var me=this,
            config=me.config,
            listeners=config.listeners?config.listeners:{},
            focus=listeners.focus?listeners.focus:ObjectHelper.emptyFunction;
        focus(element);
    }
    onBlur(element){
        var me=this,
            config=me.config,
            listeners=config.listeners?config.listeners:{},
            blur=listeners.blur?listeners.blur:ObjectHelper.emptyFunction;
        blur(element);
    }
    onClick(element){
        var me=this,
            config=me.config,
            listeners=config.listeners?config.listeners:{},
            click=listeners.click?listeners.click:ObjectHelper.emptyFunction;
        click(element);
    }
    onValidate(valid, message){
        var me=this,
            config=me.config,
            listeners=config.listeners?config.listeners:{},
            validate=listeners.validate?listeners.validate:ObjectHelper.emptyFunction;
        validate(valid, message);
    }
    onChange(element){
        var me=this,
            config=me.config,
            listeners=config.listeners?config.listeners:{},
            change=listeners.change?listeners.change:ObjectHelper.emptyFunction;
        change(element);
    }
}