import {useForm} from "react-hook-form";
import {Input, Modal} from "@/fa/components";
import {useMutation} from "@tanstack/react-query";
import {loginApiCall} from "@/fa/api/Auth";
import {useUser} from "@/store/AuthContext";
import {useModal} from "@/store/ModalContext";
import {toast} from "react-toastify";

interface LoginData {
    identifier: string,
    password: string
}

export function LoginModal() {
    const {register, handleSubmit, formState: {errors}} = useForm<LoginData>({
        mode: "onTouched"
    })
    const mutate = useMutation({mutationFn: loginApiCall})
    const {closeModal, openModal} = useModal()
    const {onLogin, isLogin} = useUser()
    const submitHandler = (data: LoginData) => {
        mutate.mutate(data, {
            onSuccess: (response) => {
                onLogin(response.jwt, response.user)
                console.log("isLogin", isLogin)
                closeModal()
                toast.success(`Welcome ${response.user.username}`)
            }
        })
    }

    return (
        <>
            <Modal title={"ورود"}>
                <form onSubmit={handleSubmit(submitHandler)}
                      className="p-12 rounded-2xl bg-white text-sm lg:text-base flex flex-col gap-3">
                    <Input register={register('identifier', {required: true})} type={'text'} label={"نام کاربری"}
                           errors={errors} {...{placeholder: "نام کاربری را وارد کنید"}}/>
                    <Input register={register('password', {required: "رمز عبور نادرست است."})} type={'password'}
                           label={"رمز عبور"} errors={errors} {...{placeholder: "رمز عبور را وارد کنید"}}/>
                    <div className={'text-sm text-secondary-100 font-medium mb-3'}>حساب کاربری ندارید؟ <span
                        onClick={() => openModal('register')} className={'cursor-pointer hover:text-secondary-400 font-bold'}>ثبت‌نام</span></div>
                    <button className="w-full text-center bg-primary-100 p-4 rounded-2xl text-white text-lg font-bold mt-2"
                            type="submit">ورود
                    </button>
                </form>
            </Modal>
        </>
    );
}