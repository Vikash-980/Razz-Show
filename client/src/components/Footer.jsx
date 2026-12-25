import React from 'react'
import { assets } from '../assets/assets'

const Footer = () => {
  return (
    <footer className="mt-40 w-full max-w-full px-4 sm:px-6 md:px-16 lg:px-36 text-gray-300">
            <div className="flex w-full flex-col justify-between gap-10 border-b border-gray-500 pb-14 md:flex-col lg:flex-row">
                <div className="min-w-0 md:max-w-96">
                    <img alt="RazzShow logo" className="h-11 max-w-full object-contain object-left" src={assets.logo1} />
                    <p className="mt-6 text-sm">
                        Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book.
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-4">
                        <img src={assets.googlePlay} alt="google play" className="h-9 w-auto" />
                        <img src={assets.appStore} alt="app store" className="h-10 w-auto" />
                    </div>
                </div>
                <div className="flex min-w-0 flex-1 items-start justify-between gap-6 sm:gap-12 md:justify-between md:gap-8 lg:justify-end lg:gap-40">
                    <div className="shrink-0">
                        <h2 className="font-semibold mb-5">Company</h2>
                        <ul className="text-sm space-y-2">
                            <li><a href="#">Home</a></li>
                            <li><a href="#">About us</a></li>
                            <li><a href="#">Contact us</a></li>
                            <li><a href="#">Privacy policy</a></li>
                        </ul>
                    </div>
                    <div className="min-w-0">
                        <h2 className="font-semibold mb-5">Razz Show</h2>
                        <div className="text-sm space-y-2">
                            <p className="break-all sm:break-normal">razzshow26@gmail.com</p>
                        </div>
                    </div>
                </div>
            </div>
            <p className="pt-4 text-center text-sm pb-5">
                Copyright {new Date().getFullYear()} © <a href="https://prebuiltui.com">RazzShow</a>. All Right Reserved.
            </p>
        </footer>
  )
}

export default Footer
