import ObjectHelper from "../../helpers/ObjectHelper";
import DOMHelper from "../../helpers/DOMHelper";
import ElementBaseBehavior from "../../element/behavior/ElementBaseBehavior";
import StringValidator from "../../validator/StringValidator";
import ErrorDisplayerFieldView from "../displayer/ErrorDisplayerFieldView";

export default class CellphoneNumberFieldView extends ElementBaseBehavior{
    constructor(config){
        super();
        this.config = ObjectHelper.mix(DEFAULT_CONFIG, config);
        if(this.config.paymentForm){
            this.paymentForm=this.config.paymentForm;
            this.localeService=this.paymentForm.localeService;
        }else{
            throw Error('CellphoneNumberFieldView constructor requires a paymentForm in config parameter');
        }
        this.initInput();
        this.initContainer();
        this.initErrorDisplayer();
        this.bindEvents(this.input);
    }

    initInput(){
        var me=this,
            element = DOMHelper.querySingleElement(
            this.paymentForm.getEl(),
            this.config.selectors.input
        );
        if(element){
            element.addEventListener('keyup',function(){
                me.onKeyPress(element);
            })
            this.input=element;
        }else{
            throw Error('CellphoneNumberFieldView input is not present');
        }
        
    }

    initContainer(){
        var element = DOMHelper.querySingleElement(
            this.paymentForm.getEl(),
            this.config.selectors.container
        );
        if(element){
            this.container=element;
        }else{
            throw Error('CellphoneNumberFieldView container is not present');
        }
    }
    initErrorDisplayer(){
        this.errorDisplayer = new ErrorDisplayerFieldView({
            paymentForm: this.config.paymentForm,
            errorDisplayer: this.config.selectors.errorDisplayer
        });
    }
    onKeyPress(input){
        var value=input.value;
        this.formatInputValue(input);
        this.onChangeValue(input, input.value);
    }
    onChangeValue(input, newValue){
        var me=this,
            config=me.config,
            listeners=config.listeners?config.listeners:{},
            change=listeners.change?listeners.change:ObjectHelper.emptyFunction;
        change(input, newValue);
    }
    formatInputValue(input){
        var format = 'xxx xxx xxx';
        var currentValue = input.value;
        var newValue = this.formatCellphoneNumber(currentValue, format);
        if (newValue != currentValue) {
            var currentSelectionStart = input.selectionStart,
                newLength = newValue.length,
                newStartValue = currentValue.substring(0, currentSelectionStart).replace(new RegExp(' ', 'g'), '');
            var spacesCount = 0;
            for (var i = 0; i < newLength; i++) {
                var currentChar = newValue.charAt(i);
                if ((i - spacesCount) >= newStartValue.length) {
                    break;
                }
                if (currentChar == ' ') {
                    spacesCount++;
                }
            }
            var newSelectionStart = newStartValue.length + spacesCount;
            input.value = newValue;
            setTimeout(function () {
                input.setSelectionRange(newSelectionStart, newSelectionStart);
            }, 1)
        }
    }
    formatCellphoneNumber(inputNumber, format) {
        var numAppendedChars = 0;
        var formattedNumber = '';
        var formatString = format;
        inputNumber = inputNumber.replace(new RegExp('[^0-9]', 'g'), '');
        inputNumber = inputNumber.replace(new RegExp(' ', 'g'), '');
        for (var i = 0; i < inputNumber.length; i++) {
            var numFormatIndex = i + numAppendedChars;
            if (!formatString || numFormatIndex >= formatString.length) {
                return inputNumber;
            }
            if (formatString.charAt(numFormatIndex) !== 'x') {
                numAppendedChars++;
                formattedNumber += formatString.charAt(numFormatIndex) + inputNumber.charAt(i);
            } else {
                formattedNumber += inputNumber.charAt(i);
            }
        }
        return formattedNumber;
    }
    validate(){
        DOMHelper.removeClass(this.container,'invalid-field');
        try {
            var value=this.input.value;
            if(StringValidator.isEmpty(value)){
                throw Error('FORM.INPUTS.VALIDATOR.CELLPHONENUMBER-EMPTY');
            }
            this.validateCellphoneNumber(value);
        } catch (error) {
            var errorMessage=this.localeService.getMessage(error.message);
            this.handleValidator(errorMessage);
            this.onValidate(false, errorMessage);
            return false;
        }
        this.onValidate(true);
        return true;
    }
    validateCellphoneNumber(value){
        var cellphoneNumberValue = value.replace(new RegExp(' ', 'g'), '');
        var regNumber = /^\d+$/;
        if (cellphoneNumberValue.length != 9 || !regNumber.test(cellphoneNumberValue)) {
            throw Error('FORM.INPUTS.VALIDATOR.CELLPHONENUMBER-INVALID');
        }
    }
    handleValidator(message){
        DOMHelper.addClass(this.container,'invalid-field');
    }
    getRawValue(){
        var me=this,
            input=me.input,
            value=input.value,
            rawValue=value.replace(new RegExp(' ', 'g'), '');
        return rawValue;
    }
    getErrorDisplayer(){
        var me=this,
            errorDisplayer=me.errorDisplayer
        return errorDisplayer;
    }
}
const DEFAULT_CONFIG={
    selectors:{
        input: '[epago-identifier=cellphone-number]',
        container: '[epago-container=field-cellphone-number]',
        errorDisplayer: '[epago-identifier=error-displayer-field-cellphonenumber]'
    }
}